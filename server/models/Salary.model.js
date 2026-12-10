import mongoose from 'mongoose'
import { Schema } from "mongoose";

const SalarySchema = new Schema({
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Employee",
        required: true
    },
    basicpay: {
        type: Number,
        required: true
    },
    bonuses: {
        type: Number,
        required: true
    },
    deductions: {
        type: Number,
        required: true
    },
    netpay: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        required: true
    },
    duedate: {
        type: Date,
        required: true,
        validate: {
            validator: (v) => v >= new Date(),
            message: "Due date must be in the future",
        }
    },
    paymentdate: {
        type: Date,
    },
    // 发薪周期（工资所属月份，格式 YYYY-MM），用于区分同月多次发放/补发
    payperiod: {
        type: String,
        match: [/^\d{4}-(0[1-9]|1[0-2])$/, "Pay period must be YYYY-MM"],
    },
    status: {
        type: String,
        required: true,
        enum: ["Pending", "Delayed", "Paid"],
        default: "Pending",
    },
    organizationID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization"
    }
}, { timestamps: true });

export const Salary = mongoose.model('Salary', SalarySchema)