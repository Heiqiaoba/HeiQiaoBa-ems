import { Department } from "../models/Department.model.js"
import { writeAuditLog } from "./AuditLog.controller.js"
import { Employee } from "../models/Employee.model.js"
import { HumanResources } from "../models/HR.model.js"
import { Notice } from "../models/Notice.model.js"
import { pushNotification, broadcastNotification } from "./Notification.controller.js"

export const HandleCreateNotice = async (req, res) => {
    try {
        const { title, content, audience, departmentID, employeeID, HRID } = req.body

        if (audience === "Department-Specific") {

            if (!title || !content || !audience || !departmentID || !HRID) {
                return res.status(404).json({ success: false, message: "All fields must be provided" })
            }

            const department = await Department.findOne({ _id: departmentID, organizationID: req.ORGID })

            if (!department) {
                return res.status(404).json({ success: false, message: "Department not found" })
            }

            const checknotice = await Notice.findOne({
                title: title,
                content: content,
                organizationID: req.ORGID,
                audience: audience,
                department: departmentID,
                createdby: HRID
            })

            if (checknotice) {
                return res.status(400).json({ success: false, message: "Specific Notice Record Already Exists" })
            }

            const notice = await Notice.create({
                title: title,
                content: content,
                audience: audience,
                department: departmentID,
                createdby: HRID,
                organizationID: req.ORGID
            })

            department.notice.push(notice._id)
            await department.save()

            // 通知该部门全部员工
            const deptEmployees = await Employee.find({ department: departmentID, organizationID: req.ORGID }, "_id")
            await broadcastNotification({
                employees: deptEmployees.map((e) => e._id),
                organizationID: req.ORGID,
                type: "notice",
                title: `新公告 / New notice: ${title}`,
                body: content.slice(0, 120),
                link: "/auth/employee/notice"
            })

            return res.status(200).json({ success: true, message: "Specific Notice Created Successfully", data: notice })
        }

        if (audience === "Employee-Specific") {
            if (!title || !content || !audience || !employeeID || !HRID) {
                return res.status(404).json({ success: false, message: "All fields must be provided" })
            }

            const employee = await Employee.findOne({ _id: employeeID, organizationID: req.ORGID })

            if (!employee) {
                return res.status(404).json({ success: false, message: "Employee not found" })
            }

            const checknotice = await Notice.findOne({
                title: title,
                content: content,
                organizationID: req.ORGID,
                audience: audience,
                employee: employeeID,
                createdby: HRID
            })

            if (checknotice) {
                return res.status(400).json({ success: false, message: "Specific Notice Record Already Exists" })
            }

            const notice = await Notice.create({
                title: title,
                content: content,
                audience: audience,
                employee: employeeID,
                createdby: HRID,
                organizationID: req.ORGID
            })

            employee.notice.push(notice._id)
            await employee.save()

            await pushNotification({
                employee: employee._id,
                organizationID: req.ORGID,
                type: "notice",
                title: `新公告 / New notice: ${title}`,
                body: content.slice(0, 120),
                link: "/auth/employee/notice"
            })

            return res.status(200).json({ success: true, message: "Specific Notice Created Successfully", data: notice })
        }

    }
    catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error })
    }
}


export const HandleAllNotice = async (req, res) => {
    try {
        const notices = await Notice.find({ organizationID: req.ORGID }).populate("employee department createdby", "firstname lastname department name description")
        const data = {
            department_notices: [],
            employee_notices: []
        }
        for (let index = 0; index < notices.length; index++) {
            if (notices[index].department) {
                data.department_notices.push(notices[index])
            }
            else if (notices[index].employee) {
                data.employee_notices.push(notices[index])
            }
        }

        return res.status(200).json({ success: true, message: "All notice records retrieved successfully", data: data })

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error })
    }
}

export const HandleNotice = async (req, res) => {
    try {
        const { noticeID } = req.params

        const notice = await Notice.findOne({ _id: noticeID, organizationID: req.ORGID })

        if (!notice) {
            return res.status(404).json({ success: false, message: "Notice not found" })
        }

        await notice.populate("employee department createdby", "firstname lastname department name description")
        return res.status(200).json({ success: true, message: "Notice record retrieved successfully", data: notice })

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error })
    }
}

export const HandleUpdateNotice = async (req, res) => {
    try {

        const { noticeID, UpdatedData } = req.body
        const notice = await Notice.findOneAndUpdate({ _id: noticeID, organizationID: req.ORGID }, UpdatedData, { new: true })

        if (!notice) {
            return res.status(404).json({ success: false, message: "Notice not found" })
        }

        return res.status(200).json({ success: true, message: "Salary record updated successfully", data: notice })

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error })
    }
}

export const HandleDeleteNotice = async (req, res) => {
    try {
        const { noticeID } = req.params

        const notice = await Notice.findOne({ _id: noticeID, organizationID: req.ORGID })

        if (!notice) {
            return res.status(404).json({ success: false, message: "Notice Record Not Found" })
        }

        if (notice.employee) {
            const employee = await Employee.findOne({ _id: notice.employee, organizationID: req.ORGID })
            employee.notice.splice(employee.notice.indexOf(noticeID), 1)

            await employee.save()
            await notice.deleteOne()
            // 审计：删除公告留痕
            await writeAuditLog(req, {
                action: "delete",
                entityType: "notice",
                entityID: notice._id,
                entityLabel: notice.title || "",
                detail: notice.audience || ""
            })

            return res.status(200).json({ success: true, message: "Notice deleted successfully" })
        }

        if (notice.department) {
            const department = await Department.findOne({ _id: notice.department, organizationID: req.ORGID })
            department.notice.splice(department.notice.indexOf(noticeID), 1)

            await department.save()
            await notice.deleteOne()
            // 审计：删除公告留痕
            await writeAuditLog(req, {
                action: "delete",
                entityType: "notice",
                entityID: notice._id,
                entityLabel: notice.title || "",
                detail: notice.audience || ""
            })

            return res.status(200).json({ success: true, message: "Notice deleted successfully" })
        }
    } catch (error) {
        return res.status(500).json({ success: false, message: "internal server error", error: error })
    }
}


// 员工：标记公告已读（幂等）
export const HandleMarkNoticeRead = async (req, res) => {
    try {
        const { noticeID } = req.body
        if (!noticeID) {
            return res.status(400).json({ success: false, message: "noticeID is required" })
        }
        const notice = await Notice.findOne({ _id: noticeID, organizationID: req.ORGID })
        if (!notice) {
            return res.status(404).json({ success: false, message: "Notice not found" })
        }
        if (!notice.readby.some((id) => String(id) === String(req.EMid))) {
            notice.readby.push(req.EMid)
            await notice.save()
        }
        return res.status(200).json({ success: true, message: "Notice marked as read", data: { readby: notice.readby.length } })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" })
    }
}
