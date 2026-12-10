import { Employee } from "../models/Employee.model.js"
import bcrypt from 'bcrypt'
import { GenerateVerificationToken } from "../utils/generateverificationtoken.js"
import { SendVerificationEmail, SendWelcomeEmail, SendForgotPasswordEmail, SendResetPasswordConfimation } from "../mail/emails.js"
import { isSmtpConfigured } from "../mail/mailer.js"
import { GenerateJwtTokenAndSetCookiesEmployee, SetVerificationCookieEmployee } from "../utils/generatejwttokenandsetcookies.js"
import { setCachedTokenVersion } from "../utils/tokenVersionCache.js"
import crypto from "crypto"
import { Organization } from "../models/Organization.model.js"


export const HandleEmplyoeeSignup = async (req, res) => {
    const { firstname, lastname, email, password, contactnumber } = req.body
    try {

        if (!firstname || !lastname || !email || !password || !contactnumber) {
            throw new Error("All Fields are required")
        }

        const organization = await Organization.findOne({ _id: req.ORGID })

        if (!organization) {
            return res.status(404).json({ success: false, message: "Organization or Company not found" })
        }

        try {
            const checkEmployee = await Employee.findOne({ email: email, organizationID: organization._id })

            if (checkEmployee) {
                return res.status(400).json({ success: false, message: `Employee already exists, please go to the login page or create new employee` })
            }

            const smtpOn = isSmtpConfigured()
            const hashedPassword = await bcrypt.hash(password, 10)
            const verificationcode = GenerateVerificationToken(6)

            const newEmployee = await Employee.create({
                firstname: firstname,
                lastname: lastname,
                email: email,
                password: hashedPassword,
                contactnumber: contactnumber,
                role: "Employee",
                // 未配置 SMTP 时自动验证，保证本地开发开箱可用
                isverified: !smtpOn,
                verificationtoken: smtpOn ? verificationcode : undefined,
                verificationtokenexpires: smtpOn ? Date.now() + 5 * 60 * 1000 : undefined,
                organizationID: organization._id
            })

            organization.employees.push(newEmployee._id)
            await organization.save()

            let verificationEmailSent = false
            if (smtpOn) {
                verificationEmailSent = await SendVerificationEmail(email, verificationcode)
            }

            // 不回传完整文档，避免泄露密码 hash / 重置令牌
            const safeEmployee = {
                _id: newEmployee._id,
                firstname: newEmployee.firstname,
                lastname: newEmployee.lastname,
                email: newEmployee.email,
                contactnumber: newEmployee.contactnumber,
                role: newEmployee.role,
                isverified: newEmployee.isverified,
            }
            return res.status(201).json({
                success: true,
                message: smtpOn ? "Employee Registered Successfully" : "Employee Registered Successfully (auto-verified: SMTP not configured)",
                data: safeEmployee,
                newEmployee: newEmployee.email,
                verificationEmailSent,
                type: "EmployeeCreate"
            })

        } catch (error) {
            res.status(400).json({ success: false, message: "Oops! Something went wrong" });
        }

    } catch (error) {
        console.log(error)
        res.status(400).json({ success: false, message: "All Fields are required" })
    }
}

export const HandleEmplyoeeVerifyEmail = async (req, res) => {
    const { verificationcode } = req.body

    try {
        const ValidateEmployee = await Employee.findOne({ verificationtoken: verificationcode, verificationtokenexpires: { $gt: Date.now() }, organizationID: req.ORGID })

        if (!ValidateEmployee) {
            return res.status(404).json({ success: false, message: "Invalid or Expired Verifiation Code" })
        }

        ValidateEmployee.isverified = true;
        ValidateEmployee.verificationtoken = undefined;
        ValidateEmployee.verificationtokenexpires = undefined;
        await ValidateEmployee.save()

        const SendWelcomeEmailStatus = await SendWelcomeEmail(ValidateEmployee.email, ValidateEmployee.firstname, ValidateEmployee.lastname)

        const safeEmployee = {
            _id: ValidateEmployee._id,
            firstname: ValidateEmployee.firstname,
            lastname: ValidateEmployee.lastname,
            email: ValidateEmployee.email,
            isverified: ValidateEmployee.isverified,
        }
        return res.status(200).json({ success: true, message: "Employee Email verified successfully", validatedEmployee: safeEmployee, SendWelcomeEmailStatus: SendWelcomeEmailStatus })

    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error })
    }
}

export const HandleResetEmplyoeeVerifyEmail = async (req, res) => {
    const { email } = req.body

    try {
        const employee = await Employee.findOne({ email: email, organizationID: req.ORGID })

        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee Email Does Not Exist, Please Enter Valid Email Address" })
        }

        if (employee.isverified) {
            return res.status(404).json({ success: false, message: "Employee Email Already verified" })
        }

        const verificationcode = GenerateVerificationToken(6)
        employee.verificationtoken = verificationcode
        employee.verificationtokenexpires = Date.now() + 5 * 60 * 1000
        await employee.save()

        const SendVerificationEmailStatus = await SendVerificationEmail(email, verificationcode)
        return res.status(200).json({ success: true, message: "Verification email sent successfully", SendVerificationEmailStatus: SendVerificationEmailStatus })

    } catch (error) {
        res.status(500).json({ success: false, message: "internal error", error: error })
    }
}


export const HandleEmplyoeeLogin = async (req, res) => {
    const { email, password } = req.body
    try {
        const employee = await Employee.findOne({ email: email })

        if (!employee) {
            return res.status(404).json({ success: false, message: "Invalid Credentials, Please Enter Correct One" })
        }

        const isMatch = await bcrypt.compare(password, employee.password)

        if (!isMatch) {
            return res.status(404).json({ success: false, message: "Invalid Credentials, Please Enter Correct One" })
        }

        if (!employee.isverified) {
            // 下发仅用于验证的短期令牌，让前端能调用验证接口
            SetVerificationCookieEmployee(res, employee._id, employee.organizationID)
            return res.status(403).json({ success: false, message: "请先验证邮箱", requireVerify: true, gologin: true })
        }

        // 停用/离职员工禁止登录
        if (employee.employmentstatus === "Inactive") {
            return res.status(403).json({ success: false, message: "账号已停用，请联系 HR / Account deactivated, contact HR", gologin: true })
        }

        const currentVersion = employee.tokenVersion ?? 0
        setCachedTokenVersion('employee', employee._id, currentVersion)
        GenerateJwtTokenAndSetCookiesEmployee(res, employee._id, employee.role, employee.organizationID, currentVersion)
        employee.lastlogin = new Date()

        await employee.save()
        return res.status(200).json({ success: true, message: "Emplyoee Login Successfull", role: employee.role })

    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error", error: error })
    }

}

export const HandleEmployeeCheck = async (req, res) => {
    try {
        const employee = await Employee.findOne({ _id: req.EMid, organizationID: req.ORGID })
        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee not found" })
        }
        return res.status(200).json({ success: true, message: "Employee Already Logged In", role: employee.role })
    } catch (error) {
        return res.status(500).json({ success: false, error: error, message: "internal error" })
    }
}

export const HandleEmplyoeeLogout = async (req, res) => {
    try {
        res.clearCookie("EMtoken")
        return res.status(200).json({ success: true, message: "Logged out successfully" })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ success: false, message: "Internal server Error" })
    }
}

// 公开路由：不依赖 req.ORGID，按邮箱全局查找。
export const HandleEmplyoeeForgotPassword = async (req, res) => {
    const { email } = req.body
    try {
        const employee = await Employee.findOne({ email: email })

        if (!employee) {
            return res.status(401).json({ success: false, message: "Employee Email Does Not Exist, Please Enter Correct One" })
        }

        const resetToken = crypto.randomBytes(25).toString('hex')
        const resetTokenExpires = Date.now() + 1000 * 60 * 60 // 1 hour

        employee.resetpasswordtoken = resetToken;
        employee.resetpasswordexpires = resetTokenExpires;
        await employee.save()

        const URL = `${process.env.CLIENT_URL}/auth/employee/resetpassword/${resetToken}`
        const SendForgotPasswordEmailStatus = await SendForgotPasswordEmail(email, URL)
        if (!SendForgotPasswordEmailStatus) {
            // 重置令牌已生成但邮件未发出：明确告知前端，避免误报"已发送"
            return res.status(200).json({ success: false, message: "邮件发送失败，请联系管理员配置 SMTP", emailSent: false, type: "EmployeeForgotPassword" })
        }
        return res.status(200).json({ success: true, message: "Reset Password Email Sent Successfully", SendForgotPasswordEmailStatus: SendForgotPasswordEmailStatus, emailSent: true, type: "EmployeeForgotPassword" })

    } catch (error) {
        res.status(500).json({ success: false, message: "internal server error", error: error })
    }
}

export const HandleEmplyoeeSetPassword = async (req, res) => {
    const { token } = req.params
    const { password } = req.body
    try {
        if (!password || password.length < 8) {
            return res.status(400).json({ success: false, message: "密码长度至少 8 位", resetpassword: false })
        }
        if (req.cookies.EMtoken) {
            res.clearCookie("EMtoken")
        }
        const employee = await Employee.findOne({ resetpasswordtoken: token, resetpasswordexpires: { $gt: Date.now() } })

        if (!employee) {
            return res.status(404).json({ success: false, message: "Invalid or Expired Reset Password Token", resetpassword: false })
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        employee.password = hashedPassword
        employee.resetpasswordtoken = undefined
        employee.resetpasswordexpires = undefined
        // 版本号 +1：使该用户此前签发的所有 JWT 立即失效
        employee.tokenVersion = (employee.tokenVersion ?? 0) + 1
        setCachedTokenVersion('employee', employee._id, employee.tokenVersion)
        await employee.save()

        const SendResetPasswordConfimationStatus = await SendResetPasswordConfimation(employee.email)
        return res.status(200).json({ success: true, message: "Password Reset Successful", SendResetPasswordConfimationStatus: SendResetPasswordConfimationStatus, resetpassword: true })
    } catch (error) {
        res.status(500).json({ success: false, message: "internal server error", error: error })
    }
}

export const HandleEmployeeCheckVerifyEmail = async (req, res) => {
    try {
        const employee = await Employee.findOne({ _id: req.EMid, organizationID: req.ORGID })

        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee not found", type: "Employeecodeavailable" })
        }

        if (employee.isverified) {
            return res.status(200).json({ success: true, message: "Employee Already Verified", type: "Employeecodeavailable", alreadyverified: true })
        }

        if ((employee.verificationtoken) && (employee.verificationtokenexpires > Date.now())) {
            return res.status(200).json({ success: true, message: "Verification Code is Still Valid", type: "Employeecodeavailable" })
        }

        return res.status(200).json({ success: false, message: "Invalid or Expired Verification Code", type: "Employeecodeavailable" })

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error })
    }
}
// 修改密码（已登录）：校验当前密码，成功后递增 tokenVersion 使其它会话失效。
export const HandleEmployeeChangePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body
    try {
        if (!newPassword || newPassword.length < 8) {
            return res.status(400).json({ success: false, message: "新密码长度至少 8 位", type: "EmployeeChangePassword" })
        }
        const employee = await Employee.findOne({ _id: req.EMid, organizationID: req.ORGID })
        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee not found", type: "EmployeeChangePassword" })
        }
        const isMatch = await bcrypt.compare(currentPassword || "", employee.password)
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "当前密码不正确", type: "EmployeeChangePassword" })
        }
        employee.password = await bcrypt.hash(newPassword, 10)
        employee.tokenVersion = (employee.tokenVersion ?? 0) + 1
        setCachedTokenVersion('employee', employee._id, employee.tokenVersion)
        await employee.save()
        res.clearCookie("EMtoken")
        return res.status(200).json({ success: true, message: "密码修改成功，请重新登录", type: "EmployeeChangePassword" })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", type: "EmployeeChangePassword" })
    }
}
