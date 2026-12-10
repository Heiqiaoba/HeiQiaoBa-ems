import { Employee } from "../models/Employee.model.js"
import { writeAuditLog } from "./AuditLog.controller.js"
import { pushNotification } from "./Notification.controller.js"
import { Salary } from "../models/Salary.model.js"

export const HandleCreateSalary = async (req, res) => {
    try {
        const { employeeID, basicpay, bonusePT, deductionPT, duedate, currency, payperiod } = req.body

        if (!employeeID || !basicpay || !bonusePT || !deductionPT || !duedate || !currency) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }

        // 发薪周期：默认取 duedate 所在月份（YYYY-MM）
        const period = payperiod || new Date(duedate).toISOString().slice(0, 7)
        if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) {
            return res.status(400).json({ success: false, message: "payperiod must be YYYY-MM / 发薪周期格式应为 YYYY-MM" })
        }

        const employee = await Employee.findOne({ _id: employeeID, organizationID: req.ORGID })

        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee not found" })
        }

        const bonuses = (basicpay * bonusePT) / 100
        const deductions = (basicpay * deductionPT) / 100
        const netpay = (basicpay + bonuses) - deductions

        // 同一员工同一发薪周期（月份）只允许一条记录；补发需用不同 payperiod
        const salarycheck = await Salary.findOne({
            employee: employeeID,
            organizationID: req.ORGID,
            payperiod: period,
        })

        if (salarycheck) {
            return res.status(400).json({ success: false, message: `Salary for pay period ${period} already exists for this employee / 该员工 ${period} 月度工资已存在` })
        }

        const salary = await Salary.create({
            employee: employeeID,
            basicpay: basicpay,
            bonuses: bonuses,
            deductions: deductions,
            netpay: netpay,
            currency: currency,
            duedate: new Date(duedate),
            payperiod: period,
            organizationID: req.ORGID
        })

        employee.salary.push(salary._id)
        await employee.save()

        return res.status(200).json({ success: true, message: "Salary created successfully", data: salary })

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

export const HandleAllSalary = async (req, res) => {
    try {
        const salary = await Salary.find({ organizationID: req.ORGID }).populate("employee", "firstname lastname department")
        return res.status(200).json({ success: true, message: "All salary records retrieved successfully", data: salary })

    } catch (error) {
        return res.status(500).json({ success: false, error: error, message: "Internal Server Error" })
    }
}

export const HandleSalary = async (req, res) => {
    try {
        const { salaryID } = req.params
        const salary = await Salary.findOne({ _id: salaryID, organizationID: req.ORGID }).populate("employee", "firstname lastname department")
        return res.status(200).json({ success: true, message: "salary found", data: salary })
    } catch (error) {
        return res.status(500).json({ success: false, error: error, message: "Internal Server Error" })
    }
}

export const HandleUpdateSalary = async (req, res) => {
    const { salaryID, basicpay, bonusePT, deductionPT, duedate, currency, status, payperiod } = req.body
    try {

        // 记录旧状态，用于判断是否新发放（→ Paid 通知员工）
        const prevSalary = await Salary.findOne({ _id: salaryID, organizationID: req.ORGID }).select("status payperiod").lean()

        const bonuses = (basicpay * bonusePT) / 100
        const deductions = (basicpay * deductionPT) / 100
        const netpay = (basicpay + bonuses) - deductions

        if (payperiod && !/^\d{4}-(0[1-9]|1[0-2])$/.test(payperiod)) {
            return res.status(400).json({ success: false, message: "payperiod must be YYYY-MM / 发薪周期格式应为 YYYY-MM" })
        }

        const updateFields = {
            basicpay: basicpay,
            bonuses: bonuses,
            deductions: deductions,
            netpay: netpay,
            currency: currency,
            duedate: new Date(duedate),
            status: status
        }
        if (payperiod) updateFields.payperiod = payperiod

        const salary = await Salary.findOneAndUpdate({ _id: salaryID, organizationID: req.ORGID }, updateFields, { new: true })

        if (!salary) {
            return res.status(404).send({ success: false, message: "Salary record does not found" })
        }

        // 新标记为 Paid 时通知员工
        if (prevSalary && prevSalary.status !== "Paid" && salary.status === "Paid") {
            await pushNotification({
                employee: salary.employee,
                organizationID: req.ORGID,
                type: "salary",
                title: "工资已发放 / Salary paid",
                body: `${salary.payperiod ?? ""} ${salary.currency} ${salary.netpay}`.trim(),
                link: "/auth/employee/salary"
            })
        }

        return res.status(200).json({ success: true, message: "Salary updated successfully", data: salary })

    } catch (error) {
        return res.status(500).json({ success: false, message: "Something went wrong", error: error })
    }
}

export const HandleDeleteSalary = async (req, res) => {
    try {
        const { salaryID } = req.params
        const salary = await Salary.findOne({ _id: salaryID, organizationID: req.ORGID })

        if (!salary) {
            return res.status(404).json({ success: false, message: "Salary record not found" })
        }

        const employee = await Employee.findOne({ _id: salary.employee, organizationID: req.ORGID })
        employee.salary.splice(employee.salary.indexOf(salaryID), 1)

        await employee.save()
        await salary.deleteOne()
        // 审计：删除工资记录留痕
        await writeAuditLog(req, {
            action: "delete",
            entityType: "salary",
            entityID: salary._id,
            detail: `basicpay ${salary.basicpay ?? ""}`
        })

        return res.status(200).json({ success: true, message: "Salary deleted successfully" })

    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, error: error, message: "Error deleting" })
    }
}