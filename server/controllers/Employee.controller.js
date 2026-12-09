import { Department } from "../models/Department.model.js" 
import { Employee } from "../models/Employee.model.js"
import { Organization } from "../models/Organization.model.js"

export const HandleAllEmployees = async (req, res) => {
    try {
        const employees = await Employee.find({ organizationID: req.ORGID }).populate("department", "name").select("firstname lastname email contactnumber department attendance notice salary leaverequest generaterequest isverified")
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
        const employee = await Employee.findOne({ _id: employeeId, organizationID: req.ORGID }).select("firstname lastname email contactnumber department attendance notice salary leaverequest generaterequest")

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
            .select("firstname lastname email contactnumber department attendance notice salary leaverequest generaterequest")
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
        const allowed = ["firstname", "lastname", "email", "contactnumber", "department"]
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
        const allowed = ["firstname", "lastname", "email", "contactnumber", "department"]
        for (const key of allowed) {
            if (UpdatedData[key] !== undefined) employee[key] = UpdatedData[key]
        }
        await employee.save()
        return res.status(200).json({ success: true, message: "Employee updated successfully", data: employee })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" })
    }
}
