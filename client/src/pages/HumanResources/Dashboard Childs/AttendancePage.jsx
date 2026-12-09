import { useMemo, useState } from "react"
import { Search, Trash2, CalendarCheck } from "lucide-react"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRAttendanceEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"
import { PageHeader, StatCard, StatusBadge } from "../../../components/common/ui-kit.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { apiService } from "../../../redux/apis/APIService.js"

export const AttendancePage = () => {
    const { t } = useI18n()
    const { data, loading, error, refetch } = useFetchList(HRAttendanceEndPoints.GETALL)
    const [query, setQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")

    const deleteAttendance = async (id) => {
        if (!window.confirm(t('common.confirm'))) return
        await apiService.delete(HRAttendanceEndPoints.DELETE(id), { withCredentials: true })
        refetch()
    }

    const list = Array.isArray(data) ? data : []
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return list.filter((r) => {
            const name = `${r?.employee?.firstname ?? ""} ${r?.employee?.lastname ?? ""}`.toLowerCase()
            return (!q || name.includes(q)) && (statusFilter === "all" || r?.status === statusFilter)
        })
    }, [list, query, statusFilter])

    const columns = [
        { key: "employee", label: t('hr.employeeName'), render: (row) => row?.employee ? `${row.employee.firstname ?? ""} ${row.employee.lastname ?? ""}`.trim() || "-" : "-" },
        { key: "status", label: t('common.status'), render: (row) => <StatusBadge status={row?.status} /> },
        {
            key: "recentLog", label: t('hr.recentLog'),
            render: (row) => {
                const logs = Array.isArray(row?.attendancelog) ? row.attendancelog : []
                if (logs.length === 0) return "-"
                const last = logs[logs.length - 1]
                return `${last.logdate ? new Date(last.logdate).toLocaleString() : "-"} · ${last.logstatus ?? "-"}`
            },
        },
        {
            key: "logCount", label: t('hr.attendanceRecords') ?? "Records",
            render: (row) => Array.isArray(row?.attendancelog) ? row.attendancelog.length : 0,
        },
        {
            key: "actions", label: t('hr.modifyEmployee'), render: (row) => (
                <CanWrite><button onClick={() => deleteAttendance(row._id)} className="hqb-btn-danger text-xs" title={t('common.delete')}><Trash2 size={14} /></button></CanWrite>
            ),
        },
    ]

    return (
        <div className="hqb-page">
            <PageHeader exportColumns={columns} exportRows={filtered} exportName="attendance" title={t('nav.attendance')} />
            {error && <p className="hqb-form-error">{error}</p>}
            {loading ? <Loading height="h-64" /> : (
                <>
                    <div className="hqb-grid-stats mb-6">
                        <StatCard label={t('nav.attendance')} value={list.length} icon={CalendarCheck} tone="indigo" />
                        <StatCard label={t('common.status')} value={list.filter((r) => r.status === "Present").length} icon={CalendarCheck} tone="emerald" />
                    </div>
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <div className="relative w-full max-w-xs">
                            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('common.search')} className="hqb-input pl-9" />
                        </div>
                        {["all", "Present", "Absent", "Not Specified"].map((s) => (
                            <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${statusFilter === s ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{s === "all" ? t('common.all') : s}</button>
                        ))}
                    </div>
                    <GenericTable columns={columns} rows={filtered} />
                </>
            )}
        </div>
    )
}
