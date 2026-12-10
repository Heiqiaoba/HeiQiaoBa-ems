import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
    ArrowLeft, Clock3, CalendarPlus, ClipboardPlus, CheckCircle2, AlertCircle,
    Trash2, Pencil, X,
} from "lucide-react"
import { apiService } from "@/redux/apis/APIService"
import { APIsEndPoints, EmployeePortalEndPoints, EmployeeLeaveBalanceEndPoints } from "@/redux/apis/APIsEndpoints"
import { LogoutButton } from "@/components/common/LogoutButton.jsx"
import { ChangePassword } from "@/components/common/ChangePassword.jsx"
import { LangSwitch } from "@/components/common/LangSwitch.jsx"
import { useI18n } from "../../i18n/index.jsx"
import { PageHeader, StatusBadge, EmptyState } from "../../components/common/ui-kit.jsx"

const today = () => new Date().toISOString().slice(0, 10)
const fmtDate = (v) => v ? new Date(v).toISOString().slice(0, 10) : "-"

export const SelfServicePage = () => {
    const { t } = useI18n()
    const navigate = useNavigate()
    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(true)
    const [leave, setLeave] = useState({ title: "", leavetype: "Annual", startdate: today(), enddate: today(), reason: "" })
    const LEAVE_TYPES = ["Annual", "Sick", "Personal", "Marriage", "Bereavement", "Unpaid"]
    const [balances, setBalances] = useState([])
    const [request, setRequest] = useState({ requesttitle: "", requestconent: "" })
    const [editingLeave, setEditingLeave] = useState(null)
    const [editingRequest, setEditingRequest] = useState(null)
    const [notice, setNotice] = useState({ type: "", text: "" })

    const loadProfile = async () => {
        const res = await apiService.get(APIsEndPoints.PROFILE, { withCredentials: true })
        setProfile(res?.data?.data ?? null)
    }

    useEffect(() => {
        let cancelled = false
        apiService.get(APIsEndPoints.PROFILE, { withCredentials: true })
            .then((res) => { if (!cancelled) setProfile(res?.data?.data ?? null) })
        apiService.get(EmployeeLeaveBalanceEndPoints.MY, { withCredentials: true })
            .then((res) => { if (!cancelled) setBalances(Array.isArray(res?.data?.data) ? res.data.data : []) })
            .catch(() => {})
            .catch((err) => { if (!cancelled && err?.response?.status === 401) navigate("/auth/employee/login") })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [navigate])

    const show = (type, text) => {
        setNotice({ type, text })
        setTimeout(() => setNotice({ type: "", text: "" }), 5000)
    }
    const fail = (err) => show("error", err?.response?.data?.message || t('common.error'))

    // 今日打卡状态
    const todayLog = profile?.attendance?.attendancelog?.find((l) => fmtDate(l.logdate) === today())
    const punchedStatus = todayLog?.logstatus ?? null

    const punch = async () => {
        try {
            if (!profile?.attendance?._id) {
                await apiService.post("/api/v1/attendance/initialize", {}, { withCredentials: true })
            }
            await apiService.patch("/api/v1/attendance/update-attendance", {
                attendanceID: profile.attendance._id, status: "Present", currentdate: today(),
            }, { withCredentials: true })
            await loadProfile()
            show("success", t('employee.punchSuccess') ?? "Attendance recorded")
        } catch (err) { fail(err) }
    }

    const fmtTime = (d) => d ? new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null
    const checkin = fmtTime(todayLog?.checkintime)
    const checkout = fmtTime(todayLog?.checkouttime)

    const submitLeave = async (e) => {
        e.preventDefault()
        try {
            if (editingLeave) {
                await apiService.patch("/api/v1/leave/employee-update-leave", {
                    leaveID: editingLeave, ...leave,
                }, { withCredentials: true })
                show("success", t('common.update') + " ✓")
                setEditingLeave(null)
            } else {
                await apiService.post(EmployeePortalEndPoints.SELF_LEAVE, leave, { withCredentials: true })
                show("success", t('employee.leaveSubmitted') ?? "Leave request submitted")
            }
            setLeave({ title: "", leavetype: "Annual", startdate: today(), enddate: today(), reason: "" })
            await loadProfile()
        } catch (err) { fail(err) }
    }

    const submitRequest = async (e) => {
        e.preventDefault()
        try {
            if (editingRequest) {
                await apiService.patch("/api/v1/generate-request/update-request-content", {
                    requestID: editingRequest, ...request,
                }, { withCredentials: true })
                show("success", t('common.update') + " ✓")
                setEditingRequest(null)
            } else {
                await apiService.post(EmployeePortalEndPoints.SELF_REQUEST, request, { withCredentials: true })
                show("success", t('employee.requestSubmitted') ?? "Request submitted")
            }
            setRequest({ requesttitle: "", requestconent: "" })
            await loadProfile()
        } catch (err) { fail(err) }
    }

    const withdrawLeave = async (id) => {
        try {
            await apiService.delete(EmployeePortalEndPoints.SELF_LEAVE_DELETE(id), { withCredentials: true })
            await loadProfile()
            show("success", t('common.cancel') + " ✓")
        } catch (err) { fail(err) }
    }
    const withdrawRequest = async (id) => {
        try {
            await apiService.delete(EmployeePortalEndPoints.SELF_REQUEST_DELETE(id), { withCredentials: true })
            await loadProfile()
            show("success", t('common.cancel') + " ✓")
        } catch (err) { fail(err) }
    }

    const editLeave = (l) => {
        setEditingLeave(l._id)
        setLeave({ title: l.title ?? "", leavetype: l.leavetype ?? "Annual", startdate: fmtDate(l.startdate), enddate: fmtDate(l.enddate), reason: l.reason ?? "" })
    }
    const editRequest = (r) => {
        setEditingRequest(r._id)
        setRequest({ requesttitle: r.requesttitle ?? "", requestconent: r.requestconent ?? "" })
    }

    const leaves = Array.isArray(profile?.leaverequest) ? profile.leaverequest : []
    const requests = Array.isArray(profile?.generaterequest) ? profile.generaterequest : []

    return (
        <div className="hqb-app-canvas">
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <button onClick={() => navigate("/auth/employee/employee-dashboard")} className="hqb-btn-ghost gap-1.5"><ArrowLeft size={16} /> {t('employee.portal')}</button>
                    <div className="flex items-center gap-2"><LangSwitch /><ChangePassword role="employee" /><LogoutButton role="employee" /></div>
                </div>
            </header>

            <main className="hqb-page">
                <PageHeader title={t('employee.selfService') ?? "Self Service"} subtitle={t('employee.selfServiceDesc') ?? undefined} />

                {notice.text && (
                    <div className={`mb-5 flex items-center gap-2 rounded-lg px-4 py-3 text-sm ${notice.type === "error" ? "border border-rose-200 bg-rose-50 text-rose-700" : "border border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
                        {notice.type === "error" ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}{notice.text}
                    </div>
                )}

                {loading ? <p className="text-slate-500">{t('common.loading')}</p> : (
                    <div className="space-y-6">
                        {/* 今日打卡状态 */}
                        <section className="hqb-card p-6">
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Clock3 size={22} /></span>
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900">{t('employee.todayAttendance') ?? "Today's Attendance"}</h2>
                                        <p className="text-xs text-slate-500">{today()}</p>
                                    </div>
                                </div>
                                {punchedStatus && <StatusBadge status={punchedStatus} />}
                            </div>
                            <p className="mb-4 text-sm text-slate-500">
                                {punchedStatus ? `${t('employee.punchedToday') ?? "Recorded today:"} ${punchedStatus}` : (t('employee.notPunched') ?? "Not recorded yet")}
                            </p>
                            {(checkin || checkout) && (
                                <div className="mb-4 flex gap-4 text-sm">
                                    <span className="text-slate-600">{t('employee.checkin')}: <b className={checkin ? "text-emerald-600" : "text-slate-400"}>{checkin ?? "-"}</b></span>
                                    <span className="text-slate-600">{t('employee.checkout')}: <b className={checkout ? "text-indigo-600" : "text-slate-400"}>{checkout ?? "-"}</b></span>
                                </div>
                            )}
                            <div className="flex gap-2">
                                <button onClick={punch} disabled={!!checkin} className="hqb-btn-primary flex-1 disabled:cursor-not-allowed disabled:opacity-50">{checkin ? t('employee.checkedIn') : t('employee.checkin')}</button>
                                <button onClick={punch} disabled={!checkin || !!checkout} className="hqb-btn-secondary flex-1 disabled:cursor-not-allowed disabled:opacity-50">{checkout ? t('employee.checkedOut') : t('employee.checkout')}</button>
                            </div>
                        </section>

                        {/* 我的假期额度 */}
                        {balances.length > 0 && (
                            <section className="hqb-card p-6">
                                <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900"><CalendarPlus size={19} className="text-amber-500" /> {t('employee.leaveBalance')}</h2>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                                    {balances.map((b) => (
                                        <div key={b.leavetype} className="rounded-xl border border-slate-200 p-3 text-center">
                                            <p className="text-xs font-medium text-slate-500">{t(`hr.leave.type.${b.leavetype}`)}</p>
                                            <p className="mt-1 text-xl font-bold text-slate-900">{b.remainingdays}<span className="text-xs font-normal text-slate-400">/{b.totaldays}</span></p>
                                            {(b.pendingdays ?? 0) > 0 && <p className="mt-0.5 text-[11px] text-amber-600">+{b.pendingdays} {t('employee.leaveBalance.pending')}</p>}
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        <div className="grid gap-5 lg:grid-cols-2">
                            {/* 请假申请 */}
                            <section className="hqb-card p-6">
                                <div className="mb-4 flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><CalendarPlus size={22} /></span>
                                        <h2 className="text-lg font-bold text-slate-900">{editingLeave ? t('common.update') : (t('employee.applyLeave') ?? "Apply Leave")}</h2>
                                    </div>
                                    {editingLeave && <button onClick={() => { setEditingLeave(null); setLeave({ title: "", leavetype: "Annual", startdate: today(), enddate: today(), reason: "" }) }} className="hqb-btn-ghost text-xs"><X size={14} /> {t('common.cancel')}</button>}
                                </div>
                                <form onSubmit={submitLeave} className="space-y-3">
                                    <input className="hqb-input" placeholder={t('hr.leaveTypeTitle')} value={leave.title} onChange={(e) => setLeave({ ...leave, title: e.target.value })} required />
                                    <select className="hqb-input" value={leave.leavetype} onChange={(e) => setLeave({ ...leave, leavetype: e.target.value })}>
                                        {LEAVE_TYPES.map((x) => <option key={x} value={x}>{t(`hr.leave.type.${x}`)}</option>)}
                                    </select>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input className="hqb-input" type="date" value={leave.startdate} onChange={(e) => setLeave({ ...leave, startdate: e.target.value })} required />
                                        <input className="hqb-input" type="date" value={leave.enddate} onChange={(e) => setLeave({ ...leave, enddate: e.target.value })} required />
                                    </div>
                                    <textarea className="hqb-input min-h-[70px] resize-y" placeholder={t('hr.leave.reason')} value={leave.reason} onChange={(e) => setLeave({ ...leave, reason: e.target.value })} required />
                                    <button type="submit" className="hqb-btn-primary w-full py-2.5">{t('auth.submit')}</button>
                                </form>

                                {/* 我的请假 */}
                                <h3 className="mb-3 mt-6 text-sm font-semibold text-slate-700">{t('employee.myLeave')}</h3>
                                {leaves.length === 0 ? <EmptyState message={t('common.nodata')} /> : (
                                    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                                        {leaves.map((l) => (
                                            <li key={l._id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium text-slate-800">{l.title} <span className="text-xs text-slate-400">{l.leavetype ? t(`hr.leave.type.${l.leavetype}`) : ""} · {fmtDate(l.startdate)} ~ {fmtDate(l.enddate)}</span></p>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1">
                                                    <StatusBadge status={l.status} />
                                                    {l.status === "Pending" && (
                                                        <>
                                                            <button onClick={() => editLeave(l)} className="hqb-btn-secondary px-2 py-1" title={t('common.update')}><Pencil size={13} /></button>
                                                            <button onClick={() => withdrawLeave(l._id)} className="hqb-btn-danger px-2 py-1" title={t('common.delete')}><Trash2 size={13} /></button>
                                                        </>
                                                    )}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>

                            {/* 审批请求 */}
                            <section className="hqb-card p-6">
                                <div className="mb-4 flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><ClipboardPlus size={22} /></span>
                                        <h2 className="text-lg font-bold text-slate-900">{editingRequest ? t('common.update') : (t('employee.applyRequest') ?? "Submit Request")}</h2>
                                    </div>
                                    {editingRequest && <button onClick={() => { setEditingRequest(null); setRequest({ requesttitle: "", requestconent: "" }) }} className="hqb-btn-ghost text-xs"><X size={14} /> {t('common.cancel')}</button>}
                                </div>
                                <form onSubmit={submitRequest} className="space-y-3">
                                    <input className="hqb-input" placeholder={t('hr.request.title') ?? "Title"} value={request.requesttitle} onChange={(e) => setRequest({ ...request, requesttitle: e.target.value })} required />
                                    <textarea className="hqb-input min-h-[70px] resize-y" placeholder={t('hr.request.content')} value={request.requestconent} onChange={(e) => setRequest({ ...request, requestconent: e.target.value })} required />
                                    <button type="submit" className="hqb-btn-primary w-full py-2.5">{t('auth.submit')}</button>
                                </form>

                                <h3 className="mb-3 mt-6 text-sm font-semibold text-slate-700">{t('nav.requests')}</h3>
                                {requests.length === 0 ? <EmptyState message={t('common.nodata')} /> : (
                                    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                                        {requests.map((r) => (
                                            <li key={r._id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                                                <div className="min-w-0"><p className="truncate text-sm font-medium text-slate-800">{r.requesttitle}</p></div>
                                                <div className="flex shrink-0 items-center gap-1">
                                                    <StatusBadge status={r.status} />
                                                    {r.status === "Pending" && (
                                                        <>
                                                            <button onClick={() => editRequest(r)} className="hqb-btn-secondary px-2 py-1" title={t('common.update')}><Pencil size={13} /></button>
                                                            <button onClick={() => withdrawRequest(r._id)} className="hqb-btn-danger px-2 py-1" title={t('common.delete')}><Trash2 size={13} /></button>
                                                        </>
                                                    )}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}
