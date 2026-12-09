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

export const HandleHRDashboard = async (req, res) => {
    try {
        const org = req.ORGID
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

        return res.status(200).json({
            success: true,
            data: {
                employees, departments, leaves, requestes, balance, notices,
                recruitments, applicants, interviews, attendanceRecords, hrCount,
                verifiedEmployees, pendingLeaves, pendingRequests, paidSalaries, presentToday,
            },
        })
    } catch (error) {
        return res.status(500).json({ success: false, message: "internal server error" })
    }
}
