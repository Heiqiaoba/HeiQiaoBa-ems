// 员工端只读页面的纯数据兼容工具
// 后端 /api/v1/employee/by-employee 的关联字段目前是 ObjectId 数组（未 populate），
// 未来若改为 populate 的对象数组，这里同时兼容 string / object 两种元素。

export const isRecordObject = (item) => (
    item !== null && typeof item === "object" && !Array.isArray(item)
)

/**
 * 将关联字段拆分为「可展示的对象记录」和「仅 ID 的记录数」
 * @param {unknown} value 接口返回的字段（如 attendance / salary / notice / leaverequest）
 * @returns {{ objects: object[], idCount: number, total: number }}
 */
export const splitRecords = (value) => {
    // 后端 populate 后：salary/notice/leaverequest 是对象数组，attendance 是单个对象。
    // 单个对象也算一条可展示记录，避免考勤页空白。
    const list = Array.isArray(value) ? value : (isRecordObject(value) ? [value] : [])
    const objects = []
    let idCount = 0

    list.forEach((item) => {
        if (isRecordObject(item)) {
            objects.push(item)
        } else {
            idCount += 1
        }
    })

    return { objects, idCount, total: list.length }
}

export const formatDate = (value) => {
    if (value === null || value === undefined || value === "") return "-"
    const date = value instanceof Date ? value : new Date(value)
    if (Number.isNaN(date.getTime())) return String(value)
    return date.toISOString().slice(0, 10)
}

export const formatText = (value, t) => {
    if (value === null || value === undefined || value === "") return "-"
    if (typeof value === "string") return value
    if (typeof value === "number") return String(value)
    if (typeof value === "boolean") return t ? (value ? t('common.yes') : t('common.no')) : (value ? "是" : "否")
    if (value instanceof Date) return formatDate(value)
    if (isRecordObject(value)) {
        const fullName = `${value.firstname ?? ""} ${value.lastname ?? ""}`.trim()
        if (fullName) return fullName
        if (value.name) return String(value.name)
        if (value._id) return String(value._id)
    }
    return String(value)
}

/** createdby / approvedby 若为 ID（未 populate），不展示原始 ID，给出友好提示 */
export const formatPerson = (value, t) => {
    if (isRecordObject(value)) return formatText(value, t)
    if (typeof value === "string" && value) return t ? t('employee.hrMemberHint') : "HR 成员（详情请联系 HR）"
    return "-"
}

/** 考勤：populate 后每个对象可能含 attendancelog 子数组，将其摊平为「日期 / 状态」行 */
export const flattenAttendance = (records, t) => {
    const rows = []

    records.forEach((record, recordIndex) => {
        const logs = Array.isArray(record.attendancelog) ? record.attendancelog : []

        if (logs.length > 0) {
            logs.forEach((log, logIndex) => {
                rows.push({
                    key: `${record._id ?? `record-${recordIndex}`}-${logIndex}`,
                    date: formatDate(log?.logdate ?? log?.date),
                    status: formatText(log?.logstatus ?? log?.status ?? record.status, t),
                })
            })
        } else {
            rows.push({
                key: String(record._id ?? `record-${recordIndex}`),
                date: formatDate(record.logdate ?? record.date),
                status: formatText(record.logstatus ?? record.status, t),
            })
        }
    })

    return rows
}
