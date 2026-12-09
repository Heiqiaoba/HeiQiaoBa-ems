import { ReadOnlyPanel } from "@/components/employee/ReadOnlyPanel"
import { flattenAttendance } from "@/components/employee/readOnlyData"
import { useI18n } from "../../i18n/index.jsx"

export const AttendancePage = () => {
    const { t } = useI18n()
    const columns = [
        { key: "date", label: t('common.date') },
        { key: "status", label: t('common.status') },
    ]

    return (
        <ReadOnlyPanel
            title={t('employee.myAttendance')}
            subtitle={t('employee.readonly.attendance')}
            icon="🗓️"
            field="attendance"
            columns={columns}
            rowsFromRecords={flattenAttendance}
            emptyHint={t('employee.empty.attendance')}
        />
    )
}
