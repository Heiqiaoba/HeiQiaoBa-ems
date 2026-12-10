import { AuditLog } from "../models/AuditLog.model.js"

// 内部工具：写一条审计日志（失败不影响业务，仅打日志）
// req 上需有 ORGID / HRid / HRname（HR 中间件注入）
export const writeAuditLog = async (req, { action, entityType, entityID = null, entityLabel = "", detail = "" }) => {
    try {
        if (!req.ORGID || !req.HRid) return
        await AuditLog.create({
            organizationID: req.ORGID,
            actorID: req.HRid,
            actorName: req.HRname || "",
            action,
            entityType,
            entityID,
            entityLabel,
            detail,
            ip: req.ip || ""
        })
    } catch (error) {
        console.error("audit log failed:", error.message)
    }
}

// HR：查询本组织审计日志（分页，最新的在前）
export const HandleGetAuditLogs = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1)
        const limit = Math.min(parseInt(req.query.limit) || 20, 100)
        const filter = { organizationID: req.ORGID }
        if (req.query.action) filter.action = req.query.action
        if (req.query.entityType) filter.entityType = req.query.entityType

        const [logs, total] = await Promise.all([
            AuditLog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
            AuditLog.countDocuments(filter)
        ])

        return res.status(200).json({
            success: true,
            message: "Audit logs retrieved",
            data: logs,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) }
        })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}
