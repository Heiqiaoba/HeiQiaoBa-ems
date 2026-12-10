import { Employee } from "../models/Employee.model.js"
import { Leave } from "../models/Leave.model.js"
import { LeaveBalance } from "../models/LeaveBalance.model.js"
import { countWorkingDays } from "../utils/leaveValidation.js"

export const LEAVE_TYPES = ["Annual", "Sick", "Personal", "Marriage", "Bereavement", "Unpaid"]

// 计算某段时间内的请假自然日数（含首尾）
export const countLeaveDays = (startdate, enddate) => {
    const start = new Date(startdate)
    const end = new Date(enddate)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 0
    return Math.floor((end - start) / 86400000) + 1
}

// HR：给员工初始化/设置某年度额度（upsert）
export const HandleSetLeaveBalance = async (req, res) => {
    try {
        const { employeeID, year, leavetype, totaldays } = req.body

        if (!employeeID || !year || !leavetype || totaldays === undefined) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }
        if (!LEAVE_TYPES.includes(leavetype)) {
            return res.status(400).json({ success: false, message: "Invalid leave type" })
        }
        if (!Number.isFinite(Number(totaldays)) || Number(totaldays) < 0) {
            return res.status(400).json({ success: false, message: "totaldays must be a non-negative number" })
        }

        const employee = await Employee.findOne({ _id: employeeID, organizationID: req.ORGID })
        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee not found" })
        }

        const balance = await LeaveBalance.findOneAndUpdate(
            { employee: employeeID, year: Number(year), leavetype, organizationID: req.ORGID },
            { $set: { totaldays: Number(totaldays) } },
            { new: true, upsert: true, setDefaultsOnInsert: true }
        )

        return res.status(200).json({ success: true, message: "Leave balance saved", data: balance })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

// HR：查全部额度（可按年份过滤）
export const HandleAllLeaveBalances = async (req, res) => {
    try {
        const { year } = req.query
        const filter = { organizationID: req.ORGID }
        if (year) filter.year = Number(year)
        const balances = await LeaveBalance.find(filter)
            .populate("employee", "firstname lastname department")
            .sort({ year: -1, leavetype: 1 })
        return res.status(200).json({ success: true, message: "Leave balances retrieved", data: balances })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

// 员工：查自己当年的各类额度与已用（含审批中占用的天数）
export const HandleMyLeaveBalances = async (req, res) => {
    try {
        const year = Number(req.query.year) || new Date().getFullYear()
        const balances = await LeaveBalance.find({ employee: req.EMid, year, organizationID: req.ORGID })

        // 审批中的请假按类型统计占用天数，作为 pending 显示
        const leaves = await Leave.find({
            employee: req.EMid,
            organizationID: req.ORGID,
            status: { $in: ["Pending", "Approved"] },
            leavetype: { $exists: true }
        })

        // 按组织工作日配置统计占用天数（跳过休息日/节假日）
        const workingDaysCache = new Map()
        for (const l of leaves) {
            workingDaysCache.set(String(l._id), await countWorkingDays(req.ORGID, l.startdate, l.enddate))
        }

        const data = LEAVE_TYPES.map((type) => {
            const b = balances.find((x) => x.leavetype === type)
            const totaldays = b?.totaldays ?? 0
            const approved = leaves
                .filter((l) => l.leavetype === type && l.status === "Approved")
                .reduce((sum, l) => sum + (workingDaysCache.get(String(l._id)) ?? countLeaveDays(l.startdate, l.enddate)), 0)
            const pending = leaves
                .filter((l) => l.leavetype === type && l.status === "Pending")
                .reduce((sum, l) => sum + (workingDaysCache.get(String(l._id)) ?? countLeaveDays(l.startdate, l.enddate)), 0)
            return {
                leavetype: type,
                year,
                totaldays,
                useddays: b?.useddays ?? approved,
                pendingdays: pending,
                remainingdays: Math.max(0, totaldays - (b?.useddays ?? approved))
            }
        })

        return res.status(200).json({ success: true, message: "My leave balances retrieved", data })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

// HR：批量初始化某年度全员某类型额度（每人相同天数）
export const HandleInitLeaveBalances = async (req, res) => {
    try {
        const { year, leavetype, totaldays } = req.body

        if (!year || !leavetype || totaldays === undefined) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }
        if (!LEAVE_TYPES.includes(leavetype)) {
            return res.status(400).json({ success: false, message: "Invalid leave type" })
        }
        if (!Number.isFinite(Number(totaldays)) || Number(totaldays) < 0) {
            return res.status(400).json({ success: false, message: "totaldays must be a non-negative number" })
        }

        const employees = await Employee.find({ organizationID: req.ORGID }, "_id")
        const ops = employees.map((emp) => ({
            updateOne: {
                filter: { employee: emp._id, year: Number(year), leavetype, organizationID: req.ORGID },
                update: { $setOnInsert: { useddays: 0 }, $set: { totaldays: Number(totaldays) } },
                upsert: true
            }
        }))
        if (ops.length) await LeaveBalance.bulkWrite(ops)

        return res.status(200).json({ success: true, message: `Initialized ${employees.length} employees' ${leavetype} balance for ${year}` })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}
