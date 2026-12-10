// 请假校验工具：日期合法性、重叠检测、工作日天数计算（供 HR 端与员工自助端共用）
import { Leave } from "../models/Leave.model.js"
import { LeaveBalance } from "../models/LeaveBalance.model.js"
import { Organization } from "../models/Organization.model.js"

// 校验日期顺序与合法性；返回错误信息或 null
export const validateLeaveDates = (startdate, enddate) => {
    const start = new Date(startdate)
    const end = new Date(enddate)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return "Invalid date format / 日期格式无效"
    }
    if (end < start) {
        return "End date must be on or after start date / 结束日期不能早于开始日期"
    }
    return null
}

// 检测与该员工其它请假（不含指定 ID）在时间上的重叠
export const findOverlappingLeave = async (employeeID, organizationID, startdate, enddate, excludeID = null) => {
    const query = {
        employee: employeeID,
        organizationID,
        // 区间重叠条件：已有 start <= 新 end 且 已有 end >= 新 start
        startdate: { $lte: new Date(enddate) },
        enddate: { $gte: new Date(startdate) }
    }
    if (excludeID) query._id = { $ne: excludeID }
    const overlap = await Leave.findOne(query)
    return overlap
}

// 按组织工作日配置计算请假工作日天数（跳过每周休息日与节假日）
export const countWorkingDays = async (organizationID, startdate, enddate) => {
    const org = await Organization.findById(organizationID).select("workdays holidays").lean()
    const workdays = org?.workdays ?? [1, 2, 3, 4, 5]
    const holidaySet = new Set((org?.holidays ?? []).map((h) => new Date(h.date).toISOString().slice(0, 10)))

    const start = new Date(startdate)
    const end = new Date(enddate)
    let days = 0
    const cursor = new Date(start)
    while (cursor <= end) {
        const iso = cursor.toISOString().slice(0, 10)
        if (workdays.includes(cursor.getUTCDay()) && !holidaySet.has(iso)) {
            days += 1
        }
        cursor.setUTCDate(cursor.getUTCDate() + 1)
    }
    return days
}

// 预检额度：返回 { ok, remaining, need, message }
export const checkLeaveBalance = async (employeeID, organizationID, leavetype, startdate, enddate) => {
    const year = new Date(startdate).getUTCFullYear()
    const need = await countWorkingDays(organizationID, startdate, enddate)
    const balance = await LeaveBalance.findOne({ employee: employeeID, year, leavetype })
    // 未设置额度：视为不限（Unpaid 也不限），只记录 need
    if (!balance) {
        return { ok: true, remaining: null, need, unlimited: true }
    }
    const remaining = Math.max(balance.totaldays - balance.useddays, 0)
    if (need > remaining) {
        return { ok: false, remaining, need, unlimited: false, message: `Insufficient ${leavetype} balance: need ${need} working day(s), only ${remaining} left / ${leavetype} 额度不足：需要 ${need} 个工作日，仅剩 ${remaining} 天` }
    }
    return { ok: true, remaining, need, unlimited: false }
}
