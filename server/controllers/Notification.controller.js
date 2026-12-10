import { Notification } from "../models/Notification.model.js"

// 内部工具：给单个员工发通知（发失败不阻塞主流程）
export const pushNotification = async ({ employee, organizationID, type, title, body = "", link = "" }) => {
    try {
        if (!employee) return null
        return await Notification.create({ employee, organizationID, type, title, body, link })
    } catch (error) {
        return null
    }
}

// 内部工具：给全体员工广播（如新公告）
export const broadcastNotification = async ({ employees, organizationID, type, title, body = "", link = "" }) => {
    try {
        if (!employees?.length) return 0
        const docs = employees.map((id) => ({ employee: id, organizationID, type, title, body, link }))
        const res = await Notification.insertMany(docs)
        return res.length
    } catch (error) {
        return 0
    }
}

// 员工：我的通知列表
export const HandleMyNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ employee: req.EMid })
            .sort({ createdAt: -1 })
            .limit(50)
        const unread = await Notification.countDocuments({ employee: req.EMid, isread: false })
        return res.status(200).json({ success: true, message: "Notifications retrieved", data: notifications, unread })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

// 员工：标记单条已读
export const HandleMarkRead = async (req, res) => {
    try {
        const { notificationID } = req.body
        if (!notificationID) {
            return res.status(400).json({ success: false, message: "notificationID is required" })
        }
        const notification = await Notification.findOneAndUpdate(
            { _id: notificationID, employee: req.EMid },
            { $set: { isread: true, readat: new Date() } },
            { new: true }
        )
        if (!notification) {
            return res.status(404).json({ success: false, message: "Notification not found" })
        }
        return res.status(200).json({ success: true, message: "Marked as read", data: notification })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

// 员工：全部标记已读
export const HandleMarkAllRead = async (req, res) => {
    try {
        const res_ = await Notification.updateMany(
            { employee: req.EMid, isread: false },
            { $set: { isread: true, readat: new Date() } }
        )
        return res.status(200).json({ success: true, message: `Marked ${res_.modifiedCount} notifications as read` })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}
