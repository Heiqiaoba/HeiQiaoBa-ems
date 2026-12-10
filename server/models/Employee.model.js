import mongoose from 'mongoose'
import { Schema } from "mongoose";

const EmployeeSchema = new Schema({
    firstname: {
        type: String,
        required: true
    },
    lastname: {
        type: String, 
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        validate: {
            validator: function (value) {
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
            },
            message: 'Invalid email address format, please enter a valid email address',
        }
    },
    password: {
        type: String,
        required: true,
    },
    contactnumber: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ["HR-Admin", "Employee", "Employee-Viewer"],
        required: true,
    },
    lastlogin: {
        type: Date,
        default: Date.now
    },
    isverified: {
        type: Boolean,
        default: false
    },
    // 在职状态：Active 在职 / Inactive 停用（停用后无法登录，历史数据保留）
    employmentstatus: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    },
    verificationtoken: {
        type: String
    },
    verificationtokenexpires: {
        type: Date
    },
    resetpasswordtoken: {
        type: String
    },
    resetpasswordexpires: {
        type: Date
    },
    // JWT 版本号：重置密码后 +1，使所有旧 token 立即失效
    tokenVersion: {
        type: Number,
        default: 0
    },
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department"
    },
    employeeid: {
        type: String,
        trim: true
    },
    dateofjoining: {
        type: Date
    },
    position: {
        type: String,
        trim: true
    },
    employmenttype: {
        type: String,
        enum: ["Full-time", "Part-time", "Contract", "Intern"],
        default: "Full-time"
    },
    attendance: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Attendance"
    },
    notice: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Notice"
        }
    ],
    salary: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Salary"
        }
    ],
    leaverequest: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Leave"
        }
    ],
    generaterequest: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "GenerateRequest"
        }
    ],
    organizationID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization"
    }
},
    { timestamps: true }
);

export const Employee = mongoose.model('Employee', EmployeeSchema)