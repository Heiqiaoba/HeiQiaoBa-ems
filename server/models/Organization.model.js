import mongoose from "mongoose";
import { Schema } from "mongoose";

const OrganizationSchema = new Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true,
    },
    employees: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee"
        }
    ],
    HRs: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "HumanResources"
        }
    ],
    // 每周工作日（0=周日 … 6=周六）
    workdays: {
        type: [Number],
        default: [1, 2, 3, 4, 5],
        validate: {
            validator: (v) => v.every((d) => Number.isInteger(d) && d >= 0 && d <= 6),
            message: "workdays must be integers 0-6"
        }
    },
    // 节假日列表（自动同步到企业日历）
    holidays: [
        {
            name: { type: String, required: true, trim: true },
            date: { type: Date, required: true }
        }
    ],
    OrganizationURL: {
        type: String,
        required: true,
        unique: true
    },
    OrganizationMail: {
        type: String,
        required: true,
        unique: true
    },
},
    {
        timestamps: true,
    })

export const Organization = mongoose.model("Organization", OrganizationSchema);