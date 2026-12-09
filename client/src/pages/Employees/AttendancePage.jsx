import { ReadOnlyPanel } from "@/components/employee/ReadOnlyPanel"
import { flattenAttendance } from "@/components/employee/readOnlyData"
import { useI18n } from "../../i18n/index.jsx"
import { AttendanceCalendar } from "../../components/employee/AttendanceCalendar.jsx"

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
            extraContent={(records) => <div className="mb-5"><AttendanceCalendar logs={records[0]?.attendancelog ?? []} /></div>}
            emptyHint={t('employee.empty.attendance')}
        />
    )
}
