import { ReadOnlyPanel } from "@/components/employee/ReadOnlyPanel"
import { formatDate, formatPerson, formatText } from "@/components/employee/readOnlyData"
import { useI18n } from "../../i18n/index.jsx"

export const LeavePage = () => {
    const { t } = useI18n()
    const columns = [
        { key: "title", label: t('hr.leave.title') },
        { key: "startdate", label: t('hr.leave.startDate') },
        { key: "enddate", label: t('hr.leave.endDate') },
        { key: "reason", label: t('employee.col.reason') },
        { key: "status", label: t('common.status') },
        { key: "approvedby", label: t('employee.col.approvedby') },
    ]

    const rowsFromRecords = (records, t) => records.map((record, index) => ({
        key: String(record._id ?? index),
        title: formatText(record.title, t),
        startdate: formatDate(record.startdate),
        enddate: formatDate(record.enddate),
        reason: formatText(record.reason, t),
        status: formatText(record.status, t),
        approvedby: formatPerson(record.approvedby, t),
    }))

    return (
        <ReadOnlyPanel
            title={t('employee.myLeave')}
            subtitle={t('employee.readonly.leave')}
            icon="🏖️"
            field="leaverequest"
            columns={columns}
            rowsFromRecords={rowsFromRecords}
            emptyHint={t('employee.empty.leave')}
        />
    )
}
