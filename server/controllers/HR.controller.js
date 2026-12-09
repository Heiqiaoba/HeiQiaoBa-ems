import { Department } from "../models/Department.model.js"
import { HumanResources } from "../models/HR.model.js"
import { Organization } from "../models/Organization.model.js"
import bcrypt from "bcrypt"

export const HandleAllHR = async (req, res) => {
    try {
        const HR = await HumanResources.find({ organizationID: req.ORGID }).populate("department")
        return res.status(200).json({ success: true, message: "All Human Resources Found Successfully", data: HR })

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error })
    }
}

export const HandleHR = async (req, res) => {
    try {
        const { HRID } = req.params
        const HR = await HumanResources.findOne({ _id: HRID, organizationID: req.ORGID })

        if (!HR) {
            return res.status(404).json({ success: false, message: "HR Record Not Found" })
        }

        return res.status(200).json({ success: true, message: "Human Resources Found Successfully", data: HR })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error })
    }
}

export const HandleUpdateHR = async (req, res) => {
    try {
        const { HRID, Updatedata } = req.body

        if (!HRID || !Updatedata) {
            return res.status(400).json({ success: false, message: "Missing HRID or Updatedata" })
        }

        // 白名单：禁止通过更新接口修改 role / organizationID / tokenVersion 等敏感字段
        const allowed = ["firstname", "lastname", "email", "contactnumber", "department"]
        const safeUpdate = {}
        for (const key of allowed) {
            if (Updatedata[key] !== undefined) safeUpdate[key] = Updatedata[key]
        }
        const updatedHR = await HumanResources.findOneAndUpdate(
            { _id: HRID, organizationID: req.ORGID },
            safeUpdate,
            { new: true }
        )

        if (!updatedHR) {
            return res.status(404).json({ success: false, message: "HR Record Not Found" })
        }

        return res.status(200).json({ success: true, message: "Human Resources Updated Successfully", data: updatedHR })

    } catch (error) {
        return res.status(500).json({ success: false, message: "internal Server Error", error: error })
    }
}

export const HandleDeleteHR = async (req, res) => {
    try {
        const { HRID } = req.params

        const HR = await HumanResources.findOne({ _id: HRID, organizationID: req.ORGID })

        if (!HR) {
            return res.status(404).json({ success: false, message: "HR Record Not Found" })
        }


        if (HR.department) {

            const department = await Department.findOne({ _id: HR.department, organizationID: req.ORGID })

            if (department && department.HumanResources.includes(HRID)) {
                const index = department.HumanResources.indexOf(HRID)
                department.HumanResources.splice(index, 1)
            }

            await department.save()
        }

        const organization = await Organization.findById(req.ORGID)
        organization.HRs.splice(organization.HRs.indexOf(HRID), 1)

        await organization.save()
        await HR.deleteOne()
        
        return res.status(200).json({ success: true, message: "Human Resources Deleted Successfully" })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error })
    }
}

// HR 管理员在当前组织内创建同事：身份取自登录态，禁止提权，密码 bcrypt 哈希。
export const HandleCreateHR = async (req, res) => {
    try {
        const { firstname, lastname, email, password, contactnumber, role } = req.body
        if (!firstname || !lastname || !email || !password || !contactnumber) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }
        // 仅允许创建 HR-Admin / HR-Viewer，禁止提到其它角色
        const safeRole = role === "HR-Viewer" ? "HR-Viewer" : "HR-Admin"
        const exists = await HumanResources.findOne({ email })
        if (exists) {
            return res.status(409).json({ success: false, message: "HR with this email already exists" })
        }
        const org = await Organization.findById(req.ORGID)
        if (!org) {
            return res.status(404).json({ success: false, message: "Organization not found" })
        }
        const hashed = await bcrypt.hash(password, 10)
        const hr = await HumanResources.create({
            firstname, lastname, email,
            password: hashed,
            contactnumber,
            role: safeRole,
            isverified: true,          // 内部创建免邮箱验证
            tokenVersion: 0,
            organizationID: org._id,
        })
        org.HRs.push(hr._id)
        await org.save()
        return res.status(201).json({ success: true, message: "HR created successfully", data: hr })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" })
    }
}
