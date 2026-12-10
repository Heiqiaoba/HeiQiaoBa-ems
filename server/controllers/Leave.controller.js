import { Employee } from "../models/Employee.model.js"
import { HumanResources } from "../models/HR.model.js"
import { Leave } from "../models/Leave.model.js"
import { LeaveBalance } from "../models/LeaveBalance.model.js"
import { pushNotification } from "./Notification.controller.js"
import { writeAuditLog } from "./AuditLog.controller.js"
import { validateLeaveDates, findOverlappingLeave, checkLeaveBalance, countWorkingDays } from "../utils/leaveValidation.js"

// 审批通过时按请假类型扣减年度额度（按组织工作日配置计天数）；拒绝时回滚已扣的天数
const adjustBalanceOnStatus = async (leave, organizationID) => {
    if (!leave.leavetype) return
    const days = await countWorkingDays(organizationID, leave.startdate, leave.enddate)
    const year = new Date(leave.startdate).getFullYear()
    const balance = await LeaveBalance.findOne({ employee: leave.employee, year, leavetype: leave.leavetype, organizationID })
    if (!balance) return
    if (leave.status === "Approved") {
        balance.useddays += days
    } else if (leave.status === "Rejected") {
        balance.useddays = Math.max(0, balance.useddays - days)
    }
    await balance.save()
}


export const HandleCreateLeave = async (req, res) => {
    try {
        const { employeeID, startdate, enddate, title, reason, leavetype } = req.body

        if (!employeeID || !startdate || !enddate || !title || !reason) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }

        const employee = await Employee.findOne({ _id: employeeID, organizationID: req.ORGID })

        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee not found" })
        }

        // 日期合法性校验
        const dateError = validateLeaveDates(startdate, enddate)
        if (dateError) {
            return res.status(400).json({ success: false, message: dateError })
        }

        // 时间段重叠校验
        const overlap = await findOverlappingLeave(employeeID, req.ORGID, startdate, enddate)
        if (overlap) {
            return res.status(409).json({ success: false, message: "Leave dates overlap with an existing request / 请假日期与已有申请重叠" })
        }

        // 额度预检（未设置额度则不限）
        const typeToCheck = leavetype || "Annual"
        const balanceCheck = await checkLeaveBalance(employeeID, req.ORGID, typeToCheck, startdate, enddate)
        if (!balanceCheck.ok) {
            return res.status(400).json({ success: false, message: balanceCheck.message })
        }

        const leave = await Leave.create({
            employee: employeeID,
            startdate: new Date(startdate),
            enddate: new Date(enddate),
            title,
            reason,
            leavetype: leavetype || "Annual",
            organizationID: req.ORGID
        })

        employee.leaverequest.push(leave._id)
        await employee.save()

        return res.status(200).json({ success: true, message: "Leave request created successfully", data: leave })

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

export const HandleAllLeaves = async (req, res) => {
    try {
        const leaves = await Leave.find({ organizationID: req.ORGID }).populate("employee approvedby", "firstname lastname department")
        return res.status(200).json({ success: true, message: "All leave records retrieved successfully", data: leaves })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

export const HandleLeave = async (req, res) => {
    try {
        const { leaveID } = req.params
        const leave = await Leave.findOne({ _id: leaveID, organizationID: req.ORGID }).populate("employee approvedby", "firstname lastname department")

        if (!leave) {
            return res.status(404).json({ success: false, message: "Leave record not found" })
        }

        return res.status(200).json({ success: true, message: "Leave record retrieved successfully", data: leave })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

export const HandleUpdateLeaveByEmployee = async (req, res) => {
    try {
        const { leaveID, startdate, enddate, title, reason, leavetype } = req.body

        if (!leaveID || !startdate || !enddate || !title || !reason) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }

        const leave = await Leave.findOne({ _id: leaveID, organizationID: req.ORGID, employee: req.EMid })

        if (!leave) {
            return res.status(404).json({ success: false, message: "Leave record not found" })
        }

        leave.startdate = new Date(startdate)
        leave.enddate = new Date(enddate)
        leave.title = title
        leave.reason = reason
        if (leavetype) leave.leavetype = leavetype

        await leave.save()

        return res.status(200).json({ success: true, message: "Leave record updated successfully", data: leave })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

export const HandleUpdateLeavebyHR = async (req, res) => {
    try {
        const { leaveID, status } = req.body

        if (!leaveID || !status) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }

        // 审批人取当前登录 HR（req.HRid），不信任请求体传入的 HRID，防止伪造操作人
        const leave = await Leave.findOne({ _id: leaveID, organizationID: req.ORGID })
        if (!leave) {
            return res.status(404).json({ success: false, message: "Leave record not found" })
        }

        const prevStatus = leave.status
        leave.status = status
        leave.approvedby = req.HRid
        await leave.save()

        // 状态变化时同步额度：Pending→Approved 扣减；Approved→Rejected 回滚
        if (leave.leavetype && prevStatus !== leave.status && (leave.status === "Approved" || (prevStatus === "Approved" && leave.status === "Rejected"))) {
            await adjustBalanceOnStatus(leave, req.ORGID)
        }

        // 状态变化时通知员工审批结果
        if (prevStatus !== leave.status && (leave.status === "Approved" || leave.status === "Rejected")) {
            await pushNotification({
                employee: leave.employee,
                organizationID: req.ORGID,
                type: "leave",
                title: leave.status === "Approved" ? "请假申请已批准 / Leave approved" : "请假申请被拒绝 / Leave rejected",
                body: `${leave.startdate.toISOString().slice(0, 10)} 至 ${leave.enddate.toISOString().slice(0, 10)}：${leave.title || leave.leavetype}`,
                link: "/auth/employee/self-service"
            })
        }

        // 审计：审批操作留痕
        await writeAuditLog(req, {
            action: leave.status === "Approved" ? "approve" : (leave.status === "Rejected" ? "reject" : "update"),
            entityType: "leave",
            entityID: leave._id,
            entityLabel: leave.title || leave.leavetype,
            detail: `status ${prevStatus} -> ${leave.status}`
        })

        return res.status(200).json({ success: true, message: "Leave record updated successfully", data: leave })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

export const HandleDeleteLeave = async (req, res) => {
    try {
        const { leaveID } = req.params
        const leave = await Leave.findOne({ _id: leaveID, organizationID: req.ORGID })

        if (!leave) {
            return res.status(404).json({ success: false, message: "Leave record not found" })
        }

        const employee = await Employee.findOne({ _id: leave.employee, organizationID: req.ORGID })
        const index = employee.leaverequest.indexOf(leaveID)
        employee.leaverequest.splice(index, 1)

        await employee.save()
        await leave.deleteOne()

        // 审计：删除请假记录留痕
        await writeAuditLog(req, {
            action: "delete",
            entityType: "leave",
            entityID: leave._id,
            entityLabel: leave.title || leave.leavetype,
            detail: `${leave.startdate?.toISOString?.().slice(0, 10) || ""} ~ ${leave.enddate?.toISOString?.().slice(0, 10) || ""}`
        })

        return res.status(200).json({ success: true, message: "Leave record deleted successfully" })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}