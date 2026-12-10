import { useMemo, useState } from "react"
import { useSelector } from "react-redux"
import { Trash2, Search, CalendarCheck } from "lucide-react"
import { isHRViewer } from "../../../utils/role"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { useHRId } from "../../../components/common/Dashboard/useHRId.js"
import { Loading } from "../../../components/common/loading.jsx"
import { apiService } from "../../../redux/apis/APIService.js"
import { HRLeaveEndPoints, HREmployeesPageEndPoints, HRLeaveBalanceEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"
import { PageHeader, StatCard, StatusBadge } from "../../../components/common/ui-kit.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { CrudDialog } from "../../../components/common/CrudDialog.jsx"

const formatDate = (v) => v ? new Date(v).toLocaleDateString() : "-"
const LEAVE_TYPES = ["Annual", "Sick", "Personal", "Marriage", "Bereavement", "Unpaid"]

export const LeavePage = () => {
    const { t } = useI18n()
    const role = useSelector((state) => state.HRReducer?.role)
    const canWrite = !isHRViewer(role)
    const { data, loading, error, refetch } = useFetchList(HRLeaveEndPoints.GETALL)
    const { data: employees } = useFetchList(HREmployeesPageEndPoints.GETALL)
    const hrId = useHRId()
    const [actionError, setActionError] = useState("")
    const [busyId, setBusyId] = useState("")
    const [query, setQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [balYear, setBalYear] = useState(String(new Date().getFullYear()))
    const [balForm, setBalForm] = useState({ employeeID: "", leavetype: "Annual", totaldays: "" })
    const [initForm, setInitForm] = useState({ leavetype: "Annual", totaldays: "" })
    const { data: balances, refetch: refetchBalances } = useFetchList(`${HRLeaveBalanceEndPoints.GETALL}?year=${balYear}`)

    const empOptions = (Array.isArray(employees) ? employees : []).map((e) => ({ value: e._id, label: `${e.firstname ?? ""} ${e.lastname ?? ""}`.trim() }))
    const fields = [
        { name: "employeeID", label: t('hr.employeeName'), type: "select", options: empOptions, required: true },
        { name: "title", label: t('hr.leaveTypeTitle'), required: true },
        { name: "leavetype", label: t('hr.leave.leavetype'), type: "select", options: LEAVE_TYPES.map((x) => ({ value: x, label: t(`hr.leave.type.${x}`) })) },
        { name: "startdate", label: t('hr.leave.startDate'), type: "date", required: true },
        { name: "enddate", label: t('hr.leave.endDate'), type: "date", required: true },
        { name: "reason", label: t('hr.leave.reason'), type: "textarea", required: true },
    ]

    const createLeave = async (v) => {
        await apiService.post(HRLeaveEndPoints.CREATE, v, { withCredentials: true })
        refetch()
    }
    const deleteLeave = async (id) => {
        if (!window.confirm(t('common.confirm'))) return
        await apiService.delete(HRLeaveEndPoints.DELETE(id), { withCredentials: true })
        refetch()
    }
    const updateStatus = async (leaveID, status) => {
        if (!hrId) { setActionError(t('hr.hrIdentityMissing')); return }
        setBusyId(leaveID); setActionError("")
        try {
            await apiService.patch(HRLeaveEndPoints.HR_UPDATE, { leaveID, status, HRID: hrId }, { withCredentials: true })
            refetch()
            refetchBalances()
        } catch (err) {
            setActionError(err?.response?.data?.message || t('hr.actionFailed'))
        } finally { setBusyId("") }
    }

    const list = Array.isArray(data) ? data : []
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return list.filter((r) => {
            const name = `${r?.employee?.firstname ?? ""} ${r?.employee?.lastname ?? ""}`.toLowerCase()
            return (!q || name.includes(q) || (r?.title ?? "").toLowerCase().includes(q)) && (statusFilter === "all" || r?.status === statusFilter)
        })
    }, [list, query, statusFilter])
    const statusLabel = (s) => s === "Approved" ? t('hr.leave.approved') : s === "Rejected" ? t('hr.leave.rejected') : s === "Pending" ? t('hr.leave.pending') : s

    const columns = [
        { key: "employee", label: t('hr.employeeName'), render: (row) => row?.employee ? `${row.employee.firstname ?? ""} ${row.employee.lastname ?? ""}`.trim() || "-" : "-" },
        { key: "title", label: t('hr.leaveTypeTitle') },
        { key: "leavetype", label: t('hr.leave.leavetype'), render: (row) => row?.leavetype ? t(`hr.leave.type.${row.leavetype}`) : "-" },
        { key: "startdate", label: t('hr.leaveDateRange'), render: (row) => `${formatDate(row?.startdate)} ~ ${formatDate(row?.enddate)}` },
        { key: "reason", label: t('hr.leave.reason') },
        { key: "status", label: t('common.status'), render: (row) => <StatusBadge status={row?.status} label={statusLabel(row?.status)} /> },
        {
            key: "actions", label: t('common.actions'), render: (row) => (
                <div className="flex items-center gap-1">
                    {row?.status === "Pending" && canWrite && (
                        <>
                            <button disabled={busyId === row._id} onClick={() => updateStatus(row._id, "Approved")} className="hqb-btn-primary text-xs disabled:opacity-50">{t('hr.leave.approve')}</button>
                            <button disabled={busyId === row._id} onClick={() => updateStatus(row._id, "Rejected")} className="hqb-btn-danger text-xs disabled:opacity-50">{t('hr.leave.reject')}</button>
                        </>
                    )}
                    {canWrite && (
                        <button onClick={() => deleteLeave(row._id)} className="hqb-btn-danger text-xs" title={t('common.delete')}><Trash2 size={14} /></button>
                    )}
                </div>
            ),
        },
    ]

    return (
        <div className="hqb-page">
            <PageHeader exportColumns={columns} exportRows={filtered} exportName="leaves" title={t('nav.leaves')} actions={<CanWrite><CrudDialog title={t('nav.leaves')} triggerLabel={t('common.add')} fields={fields} onSubmit={createLeave} /></CanWrite>} />
            {(error || actionError) && <p className="hqb-form-error">{error || actionError}</p>}
            {loading ? <Loading height="h-64" /> : (
                <>
                    <div className="hqb-grid-stats mb-6">
                        <StatCard label={t('nav.leaves')} value={list.length} icon={CalendarCheck} tone="indigo" />
                        <StatCard label={t('hr.leave.pending')} value={list.filter((r) => r.status === "Pending").length} icon={CalendarCheck} tone="amber" />
                    </div>
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <div className="relative w-full max-w-xs">
                            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('common.search')} className="hqb-input pl-9" />
                        </div>
                        {["all", "Pending", "Approved", "Rejected"].map((s) => (
                            <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${statusFilter === s ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{s === "all" ? t('common.all') : statusLabel(s)}</button>
                        ))}
                    </div>
                    <GenericTable columns={columns} rows={filtered} />
                </>
            )}

            {/* 假期额度管理 */}
            <section className="hqb-card mt-8 p-6">
                <h2 className="mb-1 text-lg font-bold text-slate-900">{t('hr.leaveBalance.title')}</h2>
                <p className="mb-4 text-xs text-slate-500">{t('hr.leaveBalance.subtitle')}</p>

                <div className="mb-4 flex flex-wrap items-end gap-3">
                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-500">{t('hr.leaveBalance.year')}</label>
                        <input type="number" value={balYear} onChange={(e) => setBalYear(e.target.value)} className="hqb-input w-28" />
                    </div>
                </div>

                <CanWrite>
                    <div className="mb-6 grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-slate-200 p-4">
                            <h3 className="mb-3 text-sm font-semibold text-slate-700">{t('hr.leaveBalance.setFor')}</h3>
                            <div className="space-y-2">
                                <select value={balForm.employeeID} onChange={(e) => setBalForm({ ...balForm, employeeID: e.target.value })} className="hqb-input">
                                    <option value="">--</option>
                                    {empOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                </select>
                                <div className="grid grid-cols-2 gap-2">
                                    <select value={balForm.leavetype} onChange={(e) => setBalForm({ ...balForm, leavetype: e.target.value })} className="hqb-input">
                                        {LEAVE_TYPES.map((x) => <option key={x} value={x}>{t(`hr.leave.type.${x}`)}</option>)}
                                    </select>
                                    <input type="number" min="0" placeholder={t('hr.leaveBalance.totaldays')} value={balForm.totaldays} onChange={(e) => setBalForm({ ...balForm, totaldays: e.target.value })} className="hqb-input" />
                                </div>
                                <button
                                    disabled={!balForm.employeeID || balForm.totaldays === ""}
                                    onClick={async () => {
                                        try {
                                            await apiService.post(HRLeaveBalanceEndPoints.SET, { ...balForm, year: Number(balYear), totaldays: Number(balForm.totaldays) }, { withCredentials: true })
                                            setBalForm({ employeeID: "", leavetype: "Annual", totaldays: "" })
                                            refetchBalances()
                                        } catch (err) { setActionError(err?.response?.data?.message || t('hr.actionFailed')) }
                                    }}
                                    className="hqb-btn-primary w-full disabled:opacity-50">{t('common.save')}</button>
                            </div>
                        </div>
                        <div className="rounded-xl border border-slate-200 p-4">
                            <h3 className="mb-3 text-sm font-semibold text-slate-700">{t('hr.leaveBalance.initAll')}</h3>
                            <div className="space-y-2">
                                <div className="grid grid-cols-2 gap-2">
                                    <select value={initForm.leavetype} onChange={(e) => setInitForm({ ...initForm, leavetype: e.target.value })} className="hqb-input">
                                        {LEAVE_TYPES.map((x) => <option key={x} value={x}>{t(`hr.leave.type.${x}`)}</option>)}
                                    </select>
                                    <input type="number" min="0" placeholder={t('hr.leaveBalance.totaldays')} value={initForm.totaldays} onChange={(e) => setInitForm({ ...initForm, totaldays: e.target.value })} className="hqb-input" />
                                </div>
                                <button
                                    disabled={initForm.totaldays === ""}
                                    onClick={async () => {
                                        try {
                                            await apiService.post(HRLeaveBalanceEndPoints.INIT, { year: Number(balYear), ...initForm, totaldays: Number(initForm.totaldays) }, { withCredentials: true })
                                            setInitForm({ leavetype: "Annual", totaldays: "" })
                                            refetchBalances()
                                            setActionError("")
                                        } catch (err) { setActionError(err?.response?.data?.message || t('hr.actionFailed')) }
                                    }}
                                    className="hqb-btn-secondary w-full disabled:opacity-50">{t('common.save')}</button>
                            </div>
                        </div>
                    </div>
                </CanWrite>

                {Array.isArray(balances) && balances.length > 0 && (
                    <GenericTable
                        columns={[
                            { key: "employee", label: t('hr.employeeName'), render: (row) => row?.employee ? `${row.employee.firstname ?? ""} ${row.employee.lastname ?? ""}`.trim() : "-" },
                            { key: "leavetype", label: t('hr.leave.leavetype'), render: (row) => t(`hr.leave.type.${row?.leavetype}`) },
                            { key: "totaldays", label: t('hr.leaveBalance.totaldays') },
                            { key: "useddays", label: t('hr.leaveBalance.useddays') },
                            { key: "remaining", label: t('hr.leaveBalance.remainingdays'), render: (row) => Math.max(0, (row?.totaldays ?? 0) - (row?.useddays ?? 0)) },
                        ]}
                        rows={balances}
                    />
                )}
            </section>
        </div>
    )
}
