import { ReadOnlyPanel } from "@/components/employee/ReadOnlyPanel"
import { formatDate, formatPerson, formatText } from "@/components/employee/readOnlyData"
import { useI18n } from "../../i18n/index.jsx"

export const NoticePage = () => {
    const { t } = useI18n()
    const columns = [
        { key: "title", label: t('hr.noticeTitle') },
        { key: "content", label: t('hr.request.content') },
        { key: "createdby", label: t('hr.noticeCreatedBy') },
        { key: "createdAt", label: t('employee.col.createdAt') },
    ]

    const rowsFromRecords = (records, t) => records.map((record, index) => ({
        key: String(record._id ?? index),
        title: formatText(record.title, t),
        content: formatText(record.content, t),
        createdby: formatPerson(record.createdby, t),
        createdAt: formatDate(record.createdAt),
    }))

    return (
        <ReadOnlyPanel
            title={t('employee.notices')}
            subtitle={t('employee.readonly.notice')}
            icon="📢"
            field="notice"
            columns={columns}
            rowsFromRecords={rowsFromRecords}
            emptyHint={t('employee.empty.notice')}
        />
    )
}
