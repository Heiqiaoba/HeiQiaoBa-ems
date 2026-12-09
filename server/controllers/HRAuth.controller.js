import { HumanResources } from "../models/HR.model.js"
import bcrypt from 'bcrypt'
import crypto from 'crypto'
import { GenerateJwtTokenAndSetCookiesHR, SetVerificationCookieHR } from "../utils/generatejwttokenandsetcookies.js"
import { setCachedTokenVersion } from "../utils/tokenVersionCache.js"
import { SendVerificationEmail, SendWelcomeEmail, SendForgotPasswordEmail, SendResetPasswordConfimation } from "../mail/emails.js"
import { GenerateVerificationToken } from "../utils/generateverificationtoken.js"
import { isSmtpConfigured } from "../mail/mailer.js"
import { Organization } from "../models/Organization.model.js"

export const HandleHRSignup = async (req, res) => {
    try {
        const { firstname, lastname, email, password, contactnumber, name, description, OrganizationURL, OrganizationMail } = req.body

        if (!name || !description || !OrganizationURL || !OrganizationMail) {
            throw new Error("All Fields are required")
        }

        if (!firstname || !lastname || !email || !password || !contactnumber) {
            throw new Error("All Fields are required")
        }

        const organization = await Organization.findOne({ name: name, OrganizationURL: OrganizationURL, OrganizationMail: OrganizationMail })

        const HR = await HumanResources.findOne({ email: email })

        if (HR) {
            return res.status(400).json({ success: false, message: "HR already exists, please go to the login page or create new HR", type: "signup" })
        }

        if (!organization && !HR) {

            const newOrganization = await Organization.create({
                name,
                description,
                OrganizationURL,
                OrganizationMail
            })

            const smtpOn = isSmtpConfigured()
            const hashedpassword = await bcrypt.hash(password, 10)
            const verificationcode = GenerateVerificationToken(6)

            const newHR = await HumanResources.create({
                firstname,
                lastname,
                email,
                password: hashedpassword,
                contactnumber,
                role: "HR-Admin",
                organizationID: newOrganization._id,
                isverified: !smtpOn,
                verificationtoken: smtpOn ? verificationcode : undefined,
                verificationtokenexpires: smtpOn ? Date.now() + 5 * 60 * 1000 : undefined
            })

            newOrganization.HRs.push(newHR._id)
            await newOrganization.save()

            GenerateJwtTokenAndSetCookiesHR(res, newHR._id, newHR.role, newOrganization._id)
            const VerificationEmailStatus = smtpOn ? await SendVerificationEmail(email, verificationcode) : false
            return res.status(201).json({ success: true, message: smtpOn ? "Organization Created Successfully & HR Registered Successfully" : "Organization Created Successfully & HR Registered Successfully (auto-verified: SMTP not configured)", VerificationEmailStatus: VerificationEmailStatus, autoVerified: !smtpOn, type: "signup", HRid: newHR._id })
        }

        if (organization && !HR) {

            const smtpOn = isSmtpConfigured()
            const hashedpassword = await bcrypt.hash(password, 10)
            const verificationcode = GenerateVerificationToken(6)

            const newHR = await HumanResources.create({
                firstname,
                lastname,
                email,
                password: hashedpassword,
                contactnumber,
                role: "HR-Admin",
                organizationID: organization._id,
                isverified: !smtpOn,
                verificationtoken: smtpOn ? verificationcode : undefined,
                verificationtokenexpires: smtpOn ? Date.now() + 5 * 60 * 1000 : undefined
            })

            organization.HRs.push(newHR._id)
            await organization.save()

            GenerateJwtTokenAndSetCookiesHR(res, newHR._id, newHR.role, organization._id)
            const VerificationEmailStatus = smtpOn ? await SendVerificationEmail(email, verificationcode) : false
            return res.status(201).json({ success: true, message: smtpOn ? "HR Registered Successfully" : "HR Registered Successfully (auto-verified: SMTP not configured)", type: "signup", VerificationEmailStatus: VerificationEmailStatus, autoVerified: !smtpOn, HRid: newHR._id })
        }

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message, type: "signup" })
    }
}

export const HandleHRVerifyEmail = async (req, res) => {
    const { verificationcode } = req.body
    try {
        const HR = await HumanResources.findOne({ verificationtoken: verificationcode, organizationID: req.ORGID, verificationtokenexpires: { $gt: Date.now() } })

        if (!HR) {
            return res.status(401).json({ success: false, message: "Invalid or Expired Verifiation Code", type: "HRverifyemail" })
        }

        HR.isverified = true;
        HR.verificationtoken = undefined;
        HR.verificationtokenexpires = undefined;
        await HR.save()

        const SendWelcomeEmailStatus = await SendWelcomeEmail(HR.email, HR.firstname, HR.lastname, HR.role)
        return res.status(200).json({ success: true, message: "Email Verified successfully", SendWelcomeEmailStatus: SendWelcomeEmailStatus, type: "HRverifyemail" })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message, type: "HRverifyemail" })
    }
}


export const HandleHRLogin = async (req, res) => {
    const { email, password } = req.body
    try {
        const HR = await HumanResources.findOne({ email: email })

        if (!HR) {
            return res.status(400).json({ success: false, message: "Invaild Credentials, Please Add Correct One", type: "HRLogin" })
        }

        const isMatch = await bcrypt.compare(password, HR.password)

        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Invaild Credentials, Please Add Correct One", type: "HRLogin" })
        }

        if (!HR.isverified) {
            // 下发仅用于验证的短期令牌，让前端能调用验证接口
            SetVerificationCookieHR(res, HR._id, HR.organizationID)
            return res.status(403).json({ success: false, message: "请先验证邮箱", requireVerify: true, gologin: true, type: "HRLogin" })
        }

        const currentVersion = HR.tokenVersion ?? 0
        setCachedTokenVersion('hr', HR._id, currentVersion)
        GenerateJwtTokenAndSetCookiesHR(res, HR._id, HR.role, HR.organizationID, currentVersion)
        HR.lastlogin = new Date()
        await HR.save()
        return res.status(200).json({ success: true, message: "HR Login Successfull", type: "HRLogin", role: HR.role })
    }
    catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error, type: "HRLogin" })
    }
}

export const HandleHRLogout = async (req, res) => {
    try {
        res.clearCookie("HRtoken")
        return res.status(200).json({ success: true, message: "HR Logged Out Successfully" })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server Error", error: error })
    }
}

export const HandleHRCheck = async (req, res) => {
    try {
        const HR = await HumanResources.findOne({ _id: req.HRid, organizationID: req.ORGID })
        if (!HR) {
            return res.status(404).json({ success: false, message: "HR not found", type: "checkHR" })
        }
        return res.status(200).json({ success: true, message: "HR Already Logged In", type: "checkHR", role: HR.role })
    } catch (error) {
        return res.status(500).json({ success: false, error: error, message: "internal error", type: "checkHR" })
    }
}

// 公开路由：不依赖 req.HRid / req.ORGID，按邮箱全局查找。
export const HandleHRForgotPassword = async (req, res) => {
    const { email } = req.body
    try {
        const HR = await HumanResources.findOne({ email: email })

        if (!HR) {
            return res.status(404).json({ success: false, message: "HR Email Does Not Exist Please Enter Correct One", type: "HRforgotpassword" })
        }

        const resetToken = crypto.randomBytes(25).toString('hex')
        const resetTokenExpires = Date.now() + 1000 * 60 * 60 // 1 hour 

        HR.resetpasswordtoken = resetToken;
        HR.resetpasswordexpires = resetTokenExpires;
        await HR.save()

        const URL = `${process.env.CLIENT_URL}/auth/HR/resetpassword/${resetToken}`
        const SendResetPasswordEmailStatus = await SendForgotPasswordEmail(email, URL)
        if (!SendResetPasswordEmailStatus) {
            return res.status(200).json({ success: false, message: "邮件发送失败，请联系管理员配置 SMTP", emailSent: false, type: "HRForgotPasswordFailed" })
        }
        return res.status(200).json({ success: true, message: "Reset Password Email Sent Successfully", SendResetPasswordEmailStatus: SendResetPasswordEmailStatus, emailSent: true, type: "HRForgotPasswordSent" })
    }
    catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error, type: "HRforgotpassword" })
    }
}

export const HandleHRResetPassword = async (req, res) => {
    const { token } = req.params
    const { password } = req.body

    try {
        if (!password || password.length < 8) {
            return res.status(400).json({ success: false, message: "密码长度至少 8 位", resetpassword: false })
        }
        if (req.cookies.HRtoken) {
            res.clearCookie("HRtoken")
        }

        const HR = await HumanResources.findOne({ resetpasswordtoken: token, resetpasswordexpires: { $gt: Date.now() } })

        if (!HR) {
            return res.status(401).json({ success: false, message: "Invalid or Expired Reset Password Token", resetpassword: false })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        HR.password = hashedPassword
        HR.resetpasswordtoken = undefined;
        HR.resetpasswordexpires = undefined;
        // 版本号 +1：使该用户此前签发的所有 JWT 立即失效
        HR.tokenVersion = (HR.tokenVersion ?? 0) + 1
        setCachedTokenVersion('hr', HR._id, HR.tokenVersion)
        await HR.save()

        const SendPasswordResetEmailStatus = await SendResetPasswordConfimation(HR.email)
        return res.status(200).json({ success: true, message: "Password Reset Successfully", SendPasswordResetEmailStatus: SendPasswordResetEmailStatus, resetpassword: true })

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error, resetpassword: false })
    }
}

export const HandleHRResetverifyEmail = async (req, res) => {
    const { email } = req.body
    try {
        const HR = await HumanResources.findOne({ email: email, _id: req.HRid, organizationID: req.ORGID })

        if (!HR) {
            return res.status(404).json({ success: false, message: "HR Email Does Not Exist, Please Enter Correct Email", type: "HRResendVerifyEmail" })
        }

        if (HR.isverified) {
            return res.status(400).json({ success: false, message: "HR Email is already Verified", type: "HRResendVerifyEmail" })
        }

        const verificationcode = GenerateVerificationToken(6)
        HR.verificationtoken = verificationcode
        HR.verificationtokenexpires = Date.now() + 5 * 60 * 1000

        await HR.save()

        const SendVerificationEmailStatus = await SendVerificationEmail(email, verificationcode)
        return res.status(200).json({ success: true, message: "Verification Email Sent Successfully", SendVerificationEmailStatus: SendVerificationEmailStatus, type: "HRResendVerifyEmail" })

    }
    catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error })
    }
}

export const HandleHRcheckVerifyEmail = async (req, res) => {
    try {
        const HR = await HumanResources.findOne({ _id: req.HRid, organizationID: req.ORGID })

        if (!HR) {
            return res.status(404).json({ success: false, message: "HR not found", type: "HRcodeavailable" })
        }

        if (HR.isverified) {
            return res.status(200).json({ success: true, message: "HR Already Verified", type: "HRcodeavailable", alreadyverified: true })
        }

        if ((HR.verificationtoken) && (HR.verificationtokenexpires > Date.now())) {
            return res.status(200).json({ success: true, message: "Verification Code is Still Valid", type: "HRcodeavailable" })
        }

        return res.status(404).json({ success: false, message: "Invalid or Expired Verification Code", type: "HRcodeavailable" })
    }
    catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error, type: "HRcodeavailable" })
    }
} 
// 修改密码（已登录）：校验当前密码，成功后递增 tokenVersion 使其它会话失效。
export const HandleHRChangePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body
    try {
        if (!newPassword || newPassword.length < 8) {
            return res.status(400).json({ success: false, message: "新密码长度至少 8 位", type: "HRChangePassword" })
        }
        const HR = await HumanResources.findOne({ _id: req.HRid, organizationID: req.ORGID })
        if (!HR) {
            return res.status(404).json({ success: false, message: "HR not found", type: "HRChangePassword" })
        }
        const isMatch = await bcrypt.compare(currentPassword || "", HR.password)
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "当前密码不正确", type: "HRChangePassword" })
        }
        HR.password = await bcrypt.hash(newPassword, 10)
        HR.tokenVersion = (HR.tokenVersion ?? 0) + 1
        setCachedTokenVersion('hr', HR._id, HR.tokenVersion)
        await HR.save()
        res.clearCookie("HRtoken")
        return res.status(200).json({ success: true, message: "密码修改成功，请重新登录", type: "HRChangePassword" })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", type: "HRChangePassword" })
    }
}
