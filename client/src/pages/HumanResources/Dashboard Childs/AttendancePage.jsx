import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRAttendanceEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"
import { PageHeader } from "../../../components/common/ui-kit.jsx"

export const AttendancePage = () => {
    const { t } = useI18n()
    const { data, loading, error } = useFetchList(HRAttendanceEndPoints.GETALL)

    const columns = [
        {
            key: "employee",
            label: t('hr.employeeName'),
            render: (row) => row?.employee
                ? `${row.employee.firstname ?? ""} ${row.employee.lastname ?? ""}`.trim() || "-"
                : "-",
        },
        { key: "status", label: t('common.status') },
        {
            key: "recentLog",
            label: t('hr.recentLog'),
            render: (row) => {
                const logs = Array.isArray(row?.attendancelog) ? row.attendancelog : []
                if (logs.length === 0) return "-"
                const last = logs[logs.length - 1]
                return `${last.logdate ? new Date(last.logdate).toLocaleString() : "-"} · ${last.logstatus ?? "-"}`
            },
        },
    ]

    return (
        <div className="hqb-page">
            <PageHeader title={t('nav.attendance')} />
            {loading ? <Loading height="h-64" /> : (
                <>
                    {error && <p className="hqb-error-text text-red-600">{error}</p>}
                    <GenericTable columns={columns} rows={data} />
                </>
            )}
        </div>
    )
}
