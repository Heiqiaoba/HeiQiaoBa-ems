import mongoose from "mongoose";
import { Schema } from "mongoose";

// 审计日志：记录 HR 端关键操作（删除/审批/创建），不可修改只追加
const AuditLogSchema = new Schema({
    organizationID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        required: true,
        index: true
    },
    // 操作者（HR 账号）
    actorID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "HumanResources",
        required: true
    },
    actorName: {
        type: String,
        required: true
    },
    // 操作类型：create / update / delete / approve / reject / export
    action: {
        type: String,
        required: true,
        enum: ["create", "update", "delete", "approve", "reject", "export"]
    },
    // 目标资源类型：employee / leave / salary / notice / department / balance / calendar / recruitment / applicant / attendance
    entityType: {
        type: String,
        required: true
    },
    entityID: {
        type: mongoose.Schema.Types.ObjectId
    },
    entityLabel: {
        type: String,
        default: ""
    },
    detail: {
        type: String,
        default: ""
    },
    ip: {
        type: String,
        default: ""
    }
}, {
    timestamps: true
})

// 只追加：禁用更新与删除（审计日志不可篡改）
AuditLogSchema.pre(["updateOne", "findOneAndUpdate", "updateMany", "deleteOne", "deleteMany", "findOneAndDelete", "findOneAndReplace"], function (next) {
    next(new Error("Audit logs are append-only / 审计日志不可修改或删除"))
})

AuditLogSchema.index({ createdAt: -1 })

export const AuditLog = mongoose.model("AuditLog", AuditLogSchema)
