import mongoose from 'mongoose'
import { Schema } from "mongoose";

// 站内通知：面向单个员工，推送点为请假审批结果、新公告、工资条生成等
const NotificationSchema = new Schema({
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "Employee"
    },
    organizationID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization"
    },
    type: {
        type: String,
        required: true,
        enum: ["leave", "notice", "salary", "attendance", "system", "request"],
        default: "system"
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    body: {
        type: String,
        default: "",
        trim: true
    },
    link: {
        type: String,
        default: ""
    },
    isread: {
        type: Boolean,
        default: false
    },
    readat: {
        type: Date,
        default: null
    }
}, { timestamps: true });

NotificationSchema.index({ employee: 1, isread: 1, createdAt: -1 });

export const Notification = mongoose.model("Notification", NotificationSchema)
