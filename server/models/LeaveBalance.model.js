import mongoose from 'mongoose'
import { Schema } from "mongoose";

// 年度假期额度：每个员工每年每种假类型一条记录，审批通过自动扣减 used
const LeaveBalanceSchema = new Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Employee"
  },
  year: {
    type: Number,
    required: true
  },
  leavetype: {
    type: String,
    required: true,
    enum: ["Annual", "Sick", "Personal", "Marriage", "Bereavement", "Unpaid"]
  },
  totaldays: {
    type: Number,
    required: true,
    min: 0
  },
  useddays: {
    type: Number,
    default: 0,
    min: 0
  },
  organizationID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Organization"
  }
}, { timestamps: true });

// 同员工同年同类型唯一
LeaveBalanceSchema.index({ employee: 1, year: 1, leavetype: 1 }, { unique: true });

export const LeaveBalance = mongoose.model("LeaveBalance", LeaveBalanceSchema)
