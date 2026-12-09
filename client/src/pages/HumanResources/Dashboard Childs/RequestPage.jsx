import { useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { Trash2, Search, ClipboardList } from "lucide-react"
import { isHRViewer } from "../../../utils/role"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { apiService } from "../../../redux/apis/APIService.js"
import { HRRequestEndPoints, HREmployeesPageEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"
import { PageHeader, StatCard, StatusBadge } from "../../../components/common/ui-kit.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { CrudDialog } from "../../../components/common/CrudDialog.jsx"

export const RequestPage = () => {
    const { t } = useI18n()
    const role = useSelector((state) => state.HRReducer?.role)
    const canWrite = !isHRViewer(role)
    const { data, loading, error, refetch } = useFetchList(HRRequestEndPoints.GETALL)
    const { data: employees } = useFetchList(HREmployeesPageEndPoints.GETALL)
    const [actionError, setActionError] = useState("")
    const [busyId, setBusyId] = useState("")
    const [query, setQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")

    const empOptions = (Array.isArray(employees) ? employees : []).map((e) => ({ value: e._id, label: `${e.firstname ?? ""} ${e.lastname ?? ""}`.trim() }))
    const fields = [
        { name: "requesttitle", label: t('hr.request.title') ?? "Title", required: true },
        { name: "employeeID", label: t('hr.employeeName'), type: "select", options: empOptions, required: true },
        { name: "requestconent", label: t('hr.request.content'), type: "textarea", required: true },
    ]

    const createRequest = async (v) => {
        await apiService.post(HRRequestEndPoints.CREATE, v, { withCredentials: true })
        refetch()
    }
    const deleteRequest = async (id) => {
        if (!window.confirm(t('common.confirm'))) return
        await apiService.delete(HRRequestEndPoints.DELETE(id), { withCredentials: true })
        refetch()
    }
    const updateStatus = async (requestID, status) => {
        setBusyId(requestID); setActionError("")
        try {
            await apiService.patch(HRRequestEndPoints.HR_UPDATE, { requestID, status }, { withCredentials: true })
            refetch()
        } catch (err) {
            setActionError(err?.response?.data?.message || t('hr.actionFailed'))
        } finally { setBusyId("") }
    }

    const list = Array.isArray(data) ? data : []
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return list.filter((r) => {
            const name = `${r?.employee?.firstname ?? ""} ${r?.employee?.lastname ?? ""}`.toLowerCase()
            return (!q || name.includes(q) || (r?.requesttitle ?? "").toLowerCase().includes(q)) && (statusFilter === "all" || r?.status === statusFilter)
        })
    }, [list, query, statusFilter])
    const statusLabel = (s) => s === "Approved" ? t('hr.leave.approved') : s === "Denied" ? t('hr.leave.rejected') : s === "Pending" ? t('hr.leave.pending') : s

    const columns = [
        { key: "requesttitle", label: t('hr.request.title') ?? "Title", render: (row) => <span className="font-medium text-slate-900">{row?.requesttitle}</span> },
        { key: "employee", label: t('hr.employeeName'), render: (row) => row?.employee ? `${row.employee.firstname ?? ""} ${row.employee.lastname ?? ""}`.trim() || "-" : "-" },
        { key: "requestconent", label: t('hr.request.content') },
        { key: "status", label: t('common.status'), render: (row) => <StatusBadge status={row?.status} label={statusLabel(row?.status)} /> },
        {
            key: "actions", label: t('common.actions'), render: (row) => (
                <div className="flex items-center gap-1">
                    {row?.status === "Pending" && canWrite && (
                        <>
                            <button disabled={busyId === row._id} onClick={() => updateStatus(row._id, "Approved")} className="hqb-btn-primary text-xs disabled:opacity-50">{t('hr.leave.approve')}</button>
                            <button disabled={busyId === row._id} onClick={() => updateStatus(row._id, "Denied")} className="hqb-btn-danger text-xs disabled:opacity-50">{t('hr.leave.reject')}</button>
                        </>
                    )}
                    {canWrite && <button onClick={() => deleteRequest(row._id)} className="hqb-btn-danger text-xs" title={t('common.delete')}><Trash2 size={14} /></button>}
                </div>
            ),
        },
    ]

    return (
        <div className="hqb-page">
            <PageHeader exportColumns={columns} exportRows={filtered} exportName="requests" title={t('nav.requests')} actions={<CanWrite><CrudDialog title={t('nav.requests')} triggerLabel={t('common.add')} fields={fields} onSubmit={createRequest} /></CanWrite>} />
            {(error || actionError) && <p className="hqb-form-error">{error || actionError}</p>}
            {loading ? <Loading height="h-64" /> : (
                <>
                    <div className="hqb-grid-stats mb-6">
                        <StatCard label={t('nav.requests')} value={list.length} icon={ClipboardList} tone="indigo" />
                        <StatCard label={t('hr.leave.pending')} value={list.filter((r) => r.status === "Pending").length} icon={ClipboardList} tone="amber" />
                    </div>
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <div className="relative w-full max-w-xs">
                            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('common.search')} className="hqb-input pl-9" />
                        </div>
                        {["all", "Pending", "Approved", "Denied"].map((s) => (
                            <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${statusFilter === s ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{s === "all" ? t('common.all') : statusLabel(s)}</button>
                        ))}
                    </div>
                    <GenericTable columns={columns} rows={filtered} />
                </>
            )}
        </div>
    )
}
