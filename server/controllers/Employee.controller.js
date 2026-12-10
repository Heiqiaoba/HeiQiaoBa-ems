import { Department } from "../models/Department.model.js" 
import { Employee } from "../models/Employee.model.js"
import { Organization } from "../models/Organization.model.js"
import { Leave } from "../models/Leave.model.js"
import { GenerateRequest } from "../models/GenerateRequest.model.js"
import { validateLeaveDates, findOverlappingLeave, checkLeaveBalance } from "../utils/leaveValidation.js"

export const HandleAllEmployees = async (req, res) => {
    try {
        const employees = await Employee.find({ organizationID: req.ORGID }).populate("department", "name").select("firstname lastname email contactnumber department employeeid dateofjoining position employmenttype attendance notice salary leaverequest generaterequest isverified")
        return res.status(200).json({ success: true, data: employees, type: "AllEmployees" })
    } catch (error) {
        return res.status(500).json({ success: false, error: error, message: "internal server error" })
    }
}

export const HandleAllEmployeesIDS = async (req, res) => {
    try {
        const employees = await Employee.find({ organizationID: req.ORGID }).populate("department", "name").select("firstname lastname department")
        return res.status(200).json({ success: true, data: employees, type: "AllEmployeesIDS" })
    } catch (error) {
        return res.status(500).json({ success: false, error: error, message: "internal server error" })
    }
}

export const HandleEmployeeByHR = async (req, res) => {
    try {
        const { employeeId } = req.params
        const employee = await Employee.findOne({ _id: employeeId, organizationID: req.ORGID }).select("firstname lastname email contactnumber department employeeid dateofjoining position employmenttype attendance notice salary leaverequest generaterequest")

        if (!employee) {
            return res.status(404).json({ success: false, message: "employee not found" })
        }
        
        return res.status(200).json({ success: true, data: employee, type: "GetEmployee" })
    }
    catch (error) {
        return res.status(404).json({ success: false, error: error, message: "employee not found" }) 
    }
}

export const HandleEmployeeByEmployee = async (req, res) => {
    try {
        const employee = await Employee.findOne({ _id: req.EMid, organizationID: req.ORGID })
            .select("firstname lastname email contactnumber department employeeid dateofjoining position employmenttype attendance notice salary leaverequest generaterequest")
            // 员工端只读页需要展示记录详情；populate 关联文档，前端同时兼容 ID 数组（见 readOnlyData.js）
            .populate("department", "name")
            .populate("attendance")
            .populate("notice", "title content audience createdAt createdby")
            .populate("salary")
            .populate("leaverequest")
            .populate("generaterequest")

        if (!employee) {
            return res.status(404).json({ success: false, message: "employee not found" })
        }

        return res.json({ success: true, message: "Employee Data Fetched Successfully", data: employee })

    } catch (error) {
        return res.json({ success: false, message: "Internal Server Error", error: error })
    }
}

export const HandleEmployeeUpdate = async (req, res) => {
    try {
        const { employeeId, updatedEmployee } = req.body
        // 员工只能修改自己的资料，且限定在本组织内；防止越权修改他人/跨组织数据
        const checkeemployee = await Employee.findOne({ _id: employeeId, organizationID: req.ORGID })

        if (!checkeemployee) {
            return res.status(404).json({ success: false, message: "employee not found" })
        }
        if (String(checkeemployee._id) !== String(req.EMid)) {
            return res.status(403).json({ success: false, message: "只能修改自己的资料" })
        }
        // 白名单：禁止员工通过更新接口提权（role / isverified / organizationID 等）
        const allowed = ["firstname", "lastname", "email", "contactnumber", "department", "employeeid", "dateofjoining", "position", "employmenttype"]
        const safeUpdate = {}
        for (const key of allowed) {
            if (updatedEmployee && updatedEmployee[key] !== undefined) safeUpdate[key] = updatedEmployee[key]
        }

        const employee = await Employee.findOneAndUpdate(
            { _id: employeeId, organizationID: req.ORGID },
            safeUpdate,
            { new: true }
        ).select("firstname lastname email contactnumber department")
        return res.status(200).json({ success: true, data: employee })

    } catch (error) {
        return res.status(500).json({ success: false, error: error, message: "internal server error" })
    }
}

export const HandleEmployeeDelete = async (req, res) => {
    try {
        const { employeeId } = req.params
        const employee = await Employee.findOne({ _id: employeeId, organizationID: req.ORGID })

        if (!employee) {
            return res.status(404).json({ success: false, message: "employee not found" })
        }

        const department = await Department.findOne({ _id: employee.department, organizationID: req.ORGID })

        if (department) {
            department.employees.splice(department.employees.indexOf(employeeId), 1)
            await department.save()
        }

        const organization = await Organization.findById(employee.organizationID)

        if (!organization) {
            return res.status(404).json({ success: false, message: "organization not found" })
        }

        organization.employees.splice(organization.employees.indexOf(employeeId), 1)

        await organization.save()
        await employee.deleteOne()

        // 审计：删除员工留痕
        await writeAuditLog(req, {
            action: "delete",
            entityType: "employee",
            entityID: employee._id,
            entityLabel: `${employee.firstname ?? ""} ${employee.lastname ?? ""}`.trim(),
            detail: employee.employeeid || ""
        })

        return res.status(200).json({ success: true, message: "Employee deleted successfully", type : "EmployeeDelete" })
    } catch (error) {
        return res.status(500).json({ success: false, error: error, message: "internal server error" })
    }
}


// HR 端更新员工基础信息：仅允许修改白名单字段，禁止提权（role/isverified/organizationID 等）
export const HandleHREmployeeUpdate = async (req, res) => {
    try {
        const { employeeID, UpdatedData } = req.body
        if (!employeeID || !UpdatedData) {
            return res.status(400).json({ success: false, message: "Missing employeeID or UpdatedData" })
        }
        const employee = await Employee.findOne({ _id: employeeID, organizationID: req.ORGID })
        if (!employee) {
            return res.status(404).json({ success: false, message: "employee not found" })
        }
        const allowed = ["firstname", "lastname", "email", "contactnumber", "department", "employeeid", "dateofjoining", "position", "employmenttype"]
        for (const key of allowed) {
            if (UpdatedData[key] !== undefined) employee[key] = UpdatedData[key]
        }
        // 在职状态切换（Active/Inactive）；停用即吊销会话
        if (UpdatedData.employmentstatus !== undefined) {
            if (!["Active", "Inactive"].includes(UpdatedData.employmentstatus)) {
                return res.status(400).json({ success: false, message: "employmentstatus must be Active or Inactive" })
            }
            const wasActive = employee.employmentstatus === "Active"
            employee.employmentstatus = UpdatedData.employmentstatus
            if (wasActive && employee.employmentstatus === "Inactive") {
                employee.tokenVersion = (employee.tokenVersion ?? 0) + 1
            }
        }
        await employee.save()
        return res.status(200).json({ success: true, message: "Employee updated successfully", data: employee })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" })
    }
}

// ===== 员工自助（所有 ID 取自 req.EMid，不信任请求体，防止越权） =====

export const HandleSelfCreateLeave = async (req, res) => {
    try {
        const { startdate, enddate, title, reason, leavetype } = req.body
        if (!startdate || !enddate || !title || !reason) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }
        const employee = await Employee.findOne({ _id: req.EMid, organizationID: req.ORGID })
        if (!employee) return res.status(404).json({ success: false, message: "Employee not found" })

        // 日期合法性校验
        const dateError = validateLeaveDates(startdate, enddate)
        if (dateError) {
            return res.status(400).json({ success: false, message: dateError })
        }

        // 时间段重叠校验
        const overlap = await findOverlappingLeave(employee._id, req.ORGID, startdate, enddate)
        if (overlap) {
            return res.status(409).json({ success: false, message: "Leave dates overlap with an existing request / 请假日期与已有申请重叠" })
        }

        // 额度预检（未设置额度则不限）
        const typeToCheck = leavetype || "Annual"
        const balanceCheck = await checkLeaveBalance(employee._id, req.ORGID, typeToCheck, startdate, enddate)
        if (!balanceCheck.ok) {
            return res.status(400).json({ success: false, message: balanceCheck.message })
        }

        const leave = await Leave.create({
            employee: employee._id, startdate: new Date(startdate), enddate: new Date(enddate),
            title, reason, leavetype: typeToCheck, status: "Pending", organizationID: req.ORGID,
        })
        employee.leaverequest.push(leave._id)
        await employee.save()
        return res.status(200).json({ success: true, message: "Leave request created successfully", data: leave })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" })
    }
}

export const HandleSelfCreateRequest = async (req, res) => {
    try {
        const { requesttitle, requestconent } = req.body
        if (!requesttitle || !requestconent) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }
        const employee = await Employee.findOne({ _id: req.EMid, organizationID: req.ORGID })
        if (!employee) return res.status(404).json({ success: false, message: "Employee not found" })
        const request = await GenerateRequest.create({
            requesttitle, requestconent, employee: employee._id,
            department: employee.department, status: "Pending", organizationID: req.ORGID,
        })
        employee.generaterequest.push(request._id)
        await employee.save()
        return res.status(200).json({ success: true, message: "Request Generated Successfully", data: request })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" })
    }
}

// 员工自助撤回：仅能删除自己的申请，ID 取自登录态
export const HandleSelfDeleteLeave = async (req, res) => {
    try {
        const { leaveID } = req.params
        const leave = await Leave.findOneAndDelete({ _id: leaveID, employee: req.EMid, organizationID: req.ORGID })
        if (!leave) return res.status(404).json({ success: false, message: "Leave record not found" })
        await Employee.updateOne({ _id: req.EMid }, { $pull: { leaverequest: leave._id } })
        return res.status(200).json({ success: true, message: "Leave request withdrawn" })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" })
    }
}

export const HandleSelfDeleteRequest = async (req, res) => {
    try {
        const { requestID } = req.params
        const request = await GenerateRequest.findOneAndDelete({ _id: requestID, employee: req.EMid, organizationID: req.ORGID })
        if (!request) return res.status(404).json({ success: false, message: "Request not found" })
        await Employee.updateOne({ _id: req.EMid }, { $pull: { generaterequest: request._id } })
        return res.status(200).json({ success: true, message: "Request withdrawn" })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" })
    }
}
