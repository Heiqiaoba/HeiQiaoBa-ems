import { Organization } from "../models/Organization.model.js"
import { CorporateCalendar } from "../models/CorporateCalendar.model.js"

// HR：读取组织设置（工作日/节假日）
export const HandleGetOrgSettings = async (req, res) => {
    try {
        const org = await Organization.findById(req.ORGID).select("name workdays holidays")
        if (!org) {
            return res.status(404).json({ success: false, message: "Organization not found" })
        }
        return res.status(200).json({ success: true, message: "Organization settings retrieved", data: org })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

// HR：更新每周工作日
export const HandleUpdateWorkdays = async (req, res) => {
    try {
        const { workdays } = req.body
        if (!Array.isArray(workdays) || !workdays.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)) {
            return res.status(400).json({ success: false, message: "workdays must be an array of integers 0-6" })
        }
        if (workdays.length === 0) {
            return res.status(400).json({ success: false, message: "At least one workday is required" })
        }
        const org = await Organization.findOneAndUpdate(
            { _id: req.ORGID },
            { $set: { workdays: [...new Set(workdays)].sort() } },
            { new: true }
        ).select("name workdays holidays")
        return res.status(200).json({ success: true, message: "Workdays updated", data: org })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

// HR：添加节假日（写入 org.holidays 并同步创建企业日历事件）
export const HandleAddHoliday = async (req, res) => {
    try {
        const { name, date } = req.body
        if (!name || !date) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }
        const holidayDate = new Date(date)
        if (Number.isNaN(holidayDate.getTime())) {
            return res.status(400).json({ success: false, message: "Invalid date" })
        }

        const org = await Organization.findById(req.ORGID)
        if (!org) {
            return res.status(404).json({ success: false, message: "Organization not found" })
        }

        const exists = org.holidays.some((h) => h.date.toISOString().slice(0, 10) === holidayDate.toISOString().slice(0, 10))
        if (exists) {
            return res.status(409).json({ success: false, message: "Holiday already exists for this date" })
        }

        org.holidays.push({ name, date: holidayDate })
        org.holidays.sort((a, b) => a.date - b.date)
        await org.save()

        // 同步到企业日历（幂等：同日同名跳过）
        const calExists = await CorporateCalendar.findOne({
            eventtitle: name,
            organizationID: req.ORGID,
            eventdate: holidayDate
        })
        if (!calExists) {
            await CorporateCalendar.create({
                eventtitle: name,
                eventdate: holidayDate,
                description: `公共节假日 / Public holiday`,
                audience: "All",
                organizationID: req.ORGID
            })
        }

        return res.status(200).json({ success: true, message: "Holiday added and synced to calendar", data: org.holidays })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}

// HR：删除节假日（同时删除对应日历事件）
export const HandleDeleteHoliday = async (req, res) => {
    try {
        const { date } = req.params
        const holidayDate = new Date(date)
        if (Number.isNaN(holidayDate.getTime())) {
            return res.status(400).json({ success: false, message: "Invalid date" })
        }

        const org = await Organization.findById(req.ORGID)
        if (!org) {
            return res.status(404).json({ success: false, message: "Organization not found" })
        }

        const target = org.holidays.find((h) => h.date.toISOString().slice(0, 10) === holidayDate.toISOString().slice(0, 10))
        if (!target) {
            return res.status(404).json({ success: false, message: "Holiday not found" })
        }

        org.holidays = org.holidays.filter((h) => h !== target)
        await org.save()

        await CorporateCalendar.deleteOne({ eventtitle: target.name, eventdate: holidayDate, organizationID: req.ORGID })

        return res.status(200).json({ success: true, message: "Holiday removed and calendar event deleted", data: org.holidays })
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }
}
