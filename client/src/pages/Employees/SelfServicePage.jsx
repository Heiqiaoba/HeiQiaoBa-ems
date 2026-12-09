import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, Clock3, CalendarPlus, ClipboardPlus, CheckCircle2, AlertCircle } from "lucide-react"
import { apiService } from "@/redux/apis/APIService"
import { APIsEndPoints, EmployeePortalEndPoints } from "@/redux/apis/APIsEndpoints"
import { LogoutButton } from "@/components/common/LogoutButton.jsx"
import { ChangePassword } from "@/components/common/ChangePassword.jsx"
import { LangSwitch } from "@/components/common/LangSwitch.jsx"
import { useI18n } from "../../i18n/index.jsx"
import { PageHeader } from "../../components/common/ui-kit.jsx"

const today = () => new Date().toISOString().slice(0, 10)

export const SelfServicePage = () => {
    const { t } = useI18n()
    const navigate = useNavigate()
    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(true)
    const [leave, setLeave] = useState({ title: "", startdate: today(), enddate: today(), reason: "" })
    const [request, setRequest] = useState({ requesttitle: "", requestconent: "" })
    const [notice, setNotice] = useState({ type: "", text: "" })

    useEffect(() => {
        let cancelled = false
        apiService.get(APIsEndPoints.PROFILE, { withCredentials: true })
            .then((res) => { if (!cancelled) setProfile(res?.data?.data ?? null) })
            .catch((err) => { if (!cancelled && err?.response?.status === 401) navigate("/auth/employee/login") })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [navigate])

    const show = (type, text) => {
        setNotice({ type, text })
        setTimeout(() => setNotice({ type: "", text: "" }), 5000)
    }

    const punch = async (status) => {
        try {
            if (!profile?.attendance?._id) {
                await apiService.post("/api/v1/attendance/initialize", {}, { withCredentials: true })
            }
            const fresh = await apiService.get(APIsEndPoints.PROFILE, { withCredentials: true })
            const attendanceId = fresh?.data?.data?.attendance?._id
            if (!attendanceId) throw new Error(t('employee.readonly.loadError'))
            await apiService.patch("/api/v1/attendance/update-attendance", {
                attendanceID: attendanceId, status, currentdate: today(),
            }, { withCredentials: true })
            show("success", t('employee.punchSuccess') ?? "Attendance recorded")
            setProfile(fresh.data.data)
        } catch (err) {
            show("error", err?.response?.data?.message || t('common.error'))
        }
    }

    const submitLeave = async (e) => {
        e.preventDefault()
        try {
            await apiService.post(EmployeePortalEndPoints.SELF_LEAVE, leave, { withCredentials: true })
            show("success", t('employee.leaveSubmitted') ?? "Leave request submitted")
            setLeave({ title: "", startdate: today(), enddate: today(), reason: "" })
        } catch (err) { show("error", err?.response?.data?.message || t('common.error')) }
    }

    const submitRequest = async (e) => {
        e.preventDefault()
        try {
            await apiService.post(EmployeePortalEndPoints.SELF_REQUEST, request, { withCredentials: true })
            show("success", t('employee.requestSubmitted') ?? "Request submitted")
            setRequest({ requesttitle: "", requestconent: "" })
        } catch (err) { show("error", err?.response?.data?.message || t('common.error')) }
    }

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
                    <div className="grid gap-5 lg:grid-cols-2">
                        {/* 签到 */}
                        <section className="hqb-card p-6">
                            <div className="mb-4 flex items-center gap-3">
                                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Clock3 size={22} /></span>
                                <div><h2 className="text-lg font-bold text-slate-900">{t('employee.punch') ?? "Attendance"}</h2><p className="text-xs text-slate-500">{today()}</p></div>
                            </div>
                            <p className="mb-4 text-sm text-slate-500">{t('employee.punchDesc') ?? "Record your attendance for today"}</p>
                            <div className="flex gap-2">
                                <button onClick={() => punch("Present")} className="hqb-btn-primary flex-1">{t('employee.punchIn') ?? "Present"}</button>
                                <button onClick={() => punch("Absent")} className="hqb-btn-secondary flex-1">{t('employee.punchOut') ?? "Absent"}</button>
                            </div>
                        </section>

                        {/* 请假申请 */}
                        <section className="hqb-card p-6">
                            <div className="mb-4 flex items-center gap-3">
                                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><CalendarPlus size={22} /></span>
                                <h2 className="text-lg font-bold text-slate-900">{t('employee.applyLeave') ?? "Apply Leave"}</h2>
                            </div>
                            <form onSubmit={submitLeave} className="space-y-3">
                                <input className="hqb-input" placeholder={t('hr.leaveTypeTitle')} value={leave.title} onChange={(e) => setLeave({ ...leave, title: e.target.value })} required />
                                <div className="grid grid-cols-2 gap-2">
                                    <input className="hqb-input" type="date" value={leave.startdate} onChange={(e) => setLeave({ ...leave, startdate: e.target.value })} required />
                                    <input className="hqb-input" type="date" value={leave.enddate} onChange={(e) => setLeave({ ...leave, enddate: e.target.value })} required />
                                </div>
                                <textarea className="hqb-input min-h-[70px] resize-y" placeholder={t('hr.leave.reason')} value={leave.reason} onChange={(e) => setLeave({ ...leave, reason: e.target.value })} required />
                                <button type="submit" className="hqb-btn-primary w-full py-2.5">{t('auth.submit')}</button>
                            </form>
                        </section>

                        {/* 审批请求 */}
                        <section className="hqb-card p-6 lg:col-span-2">
                            <div className="mb-4 flex items-center gap-3">
                                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><ClipboardPlus size={22} /></span>
                                <h2 className="text-lg font-bold text-slate-900">{t('employee.applyRequest') ?? "Submit Request"}</h2>
                            </div>
                            <form onSubmit={submitRequest} className="space-y-3">
                                <input className="hqb-input" placeholder={t('hr.request.title') ?? "Title"} value={request.requesttitle} onChange={(e) => setRequest({ ...request, requesttitle: e.target.value })} required />
                                <textarea className="hqb-input min-h-[90px] resize-y" placeholder={t('hr.request.content')} value={request.requestconent} onChange={(e) => setRequest({ ...request, requestconent: e.target.value })} required />
                                <button type="submit" className="hqb-btn-primary w-full py-2.5 sm:w-auto">{t('auth.submit')}</button>
                            </form>
                        </section>
                    </div>
                )}
            </main>
        </div>
    )
}
