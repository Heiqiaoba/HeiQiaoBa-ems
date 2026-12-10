import { Employee } from "../models/Employee.model.js"
import { Department } from "../models/Department.model.js"
import { Leave } from "../models/Leave.model.js"
import { Salary } from "../models/Salary.model.js"
import { Notice } from "../models/Notice.model.js"
import { GenerateRequest } from "../models/GenerateRequest.model.js"
import { Balance } from "../models/Balance.model.js"
import { Recruitment } from "../models/Recruitment.model.js"
import { Applicant } from "../models/Applicant.model.js"
import { Interviewinsight } from "../models/InterviewInsights.model.js"
import { Attendance } from "../models/Attendance.model.js"
import { HumanResources } from "../models/HR.model.js"
import mongoose from "mongoose"

export const HandleHRDashboard = async (req, res) => {
    try {
        const org = req.ORGID
        const orgId = mongoose.Types.ObjectId.isValid(org) ? new mongoose.Types.ObjectId(org) : org
        const [employees, departments, leaves, requestes, balance, notices, recruitments, applicants, interviews, attendanceRecords, hrCount, verifiedEmployees, pendingLeaves, pendingRequests, paidSalaries, presentToday] = await Promise.all([
            Employee.countDocuments({ organizationID: org }),
            Department.countDocuments({ organizationID: org }),
            Leave.countDocuments({ organizationID: org }),
            GenerateRequest.countDocuments({ organizationID: org }),
            Balance.find({ organizationID: org }).sort({ createdAt: 1 }),
            Notice.find({ organizationID: org }).sort({ createdAt: -1 }).limit(10).populate("createdby", "firstname lastname"),
            Recruitment.countDocuments({ organizationID: org }),
            Applicant.countDocuments({ organizationID: org }),
            Interviewinsight.countDocuments({ organizationID: org }),
            Attendance.countDocuments({ organizationID: org }),
            HumanResources.countDocuments({ organizationID: org }),
            Employee.countDocuments({ organizationID: org, isverified: true }),
            Leave.countDocuments({ organizationID: org, status: "Pending" }),
            GenerateRequest.countDocuments({ organizationID: org, status: "Pending" }),
            Salary.countDocuments({ organizationID: org, status: "Paid" }),
            Attendance.countDocuments({ organizationID: org, status: "Present" }),
        ])
        // 今日出勤人数：今天有 Present 打卡日志的去重员工数（attendanceRecords 是历史累计，语义不同）
        const todayStart = new Date()
        todayStart.setHours(0, 0, 0, 0)
        const todayAttendance = await Attendance.find({
            organizationID: org,
            "attendancelog.logdate": { $gte: todayStart },
            "attendancelog.logstatus": "Present"
        }).select("employee").lean()
        const presentTodayCount = todayAttendance.length

        // 部门人数分布
        const departmentDistribution = await Department.aggregate([
            { $match: { organizationID: orgId } },
            {
                $lookup: {
                    from: "employees",
                    localField: "_id",
                    foreignField: "department",
                    as: "members",
                },
            },
            {
                $project: {
                    name: 1,
                    count: { $size: "$members" },
                },
            },
            { $sort: { count: -1 } },
        ])

        // 考勤状态分布（按每日日志汇总）
        const attendanceStats = await Attendance.aggregate([
            { $match: { organizationID: orgId } },
            { $unwind: "$attendancelog" },
            {
                $group: {
                    _id: "$attendancelog.logstatus",
                    count: { $sum: 1 },
                },
            },
        ])

        // 招聘漏斗：申请人按状态分布
        const applicantFunnel = await Applicant.aggregate([
            { $match: { organizationID: orgId } },
            { $group: { _id: "$recruitmentstatus", count: { $sum: 1 } } },
        ])

        // 最近 6 个月请假趋势（按月）
        const leaveTrend = await Leave.aggregate([
            { $match: { organizationID: org } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
            { $limit: 6 },
        ])

        return res.status(200).json({
            success: true,
            data: {
                departmentDistribution,
                attendanceStats,
                applicantFunnel,
                leaveTrend,
                employees, departments, leaves, requestes, balance, notices,
                recruitments, applicants, interviews, attendanceRecords, hrCount,
                verifiedEmployees, pendingLeaves, pendingRequests, paidSalaries, presentToday,
                presentTodayCount,
            },
        })
    } catch (error) {
        return res.status(500).json({ success: false, message: "internal server error" })
    }
}
