import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { CalendarDays, Wallet, Megaphone, CalendarClock, HandHelping, BadgeCheck } from "lucide-react"
import { apiService } from "@/redux/apis/APIService"
import { APIsEndPoints } from "@/redux/apis/APIsEndpoints"
import { LogoutButton } from "@/components/common/LogoutButton.jsx"
import { ChangePassword } from "@/components/common/ChangePassword.jsx"
import { LangSwitch } from "@/components/common/LangSwitch.jsx"
import { NotificationBell } from "@/components/common/NotificationBell.jsx"
import { useI18n } from "../../i18n/index.jsx"
import { LinkCard } from "../../components/common/ui-kit.jsx"
import { CrudDialog } from "../../components/common/CrudDialog.jsx"

export const EmployeeDashboard = () => {
    const { t } = useI18n()
    const navigate = useNavigate()
    const [profile, setProfile] = useState(null)
    const name = profile ? `${profile.firstname ?? ""} ${profile.lastname ?? ""}`.trim() : ""

    const portalLinks = [
        { to: "/auth/employee/attendance", title: t('employee.myAttendance'), description: t('employee.myAttendanceDesc'), icon: CalendarDays, tone: "indigo" },
        { to: "/auth/employee/salary", title: t('employee.mySalary'), description: t('employee.mySalaryDesc'), icon: Wallet, tone: "emerald" },
        { to: "/auth/employee/leave", title: t('employee.myLeave'), description: t('employee.myLeaveDesc'), icon: CalendarClock, tone: "violet" },
        { to: "/auth/employee/self-service", title: t('employee.selfService') ?? "Self Service", description: t('employee.selfServiceDesc') ?? "Punch, apply leave and submit requests", icon: HandHelping, tone: "sky" },
    ]

    useEffect(() => {
        let cancelled = false
        const loadProfile = async () => {
            try {
                const response = await apiService.get(APIsEndPoints.PROFILE, { withCredentials: true })
                if (cancelled) return
                const profile = response?.data?.data ?? {}
                setProfile(profile)
            } catch (error) {
                if (!cancelled && error?.response?.status === 401) navigate("/auth/employee/login")
            }
        }
        loadProfile()
        return () => { cancelled = true }
    }, [navigate])

    return (
        <div className="hqb-app-canvas">
            {/* 顶部栏 */}
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-700 text-sm font-bold text-white">H</span>
                        <span className="text-sm font-bold text-slate-900">HeiQiaoBa EMS</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <NotificationBell />
                        <LangSwitch />
                        <ChangePassword role="employee" />
                        <LogoutButton role="employee" />
                    </div>
                </div>
            </header>

            <main className="hqb-page">
                <div className="mb-8">
                    <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">{t('employee.portal')}</p>
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                            {t('employee.welcomeName', name)}
                        </h1>
                        {profile && (
                            <CrudDialog
                                mode="edit"
                                title={t('employee.editProfile') ?? "Edit Profile"}
                                triggerLabel={t('employee.editProfile') ?? "Edit Profile"}
                                fields={[
                                    { name: "firstname", label: t('hr.firstname'), required: true },
                                    { name: "lastname", label: t('hr.lastname'), required: true },
                                    { name: "email", label: t('common.email'), type: "email", required: true },
                                    { name: "contactnumber", label: t('hr.contactNumber'), required: true },
                                ]}
                                initial={{ firstname: profile.firstname, lastname: profile.lastname, email: profile.email, contactnumber: profile.contactnumber }}
                                onSubmit={async (v) => {
                                    await apiService.patch(APIsEndPoints.UPDATE, { employeeID: profile._id, updatedEmployee: v }, { withCredentials: true })
                                    const res = await apiService.get(APIsEndPoints.PROFILE, { withCredentials: true })
                                    setProfile(res?.data?.data ?? null)
                                }}
                            />
                        )}
                    </div>
                    <p className="mt-2 text-slate-500">{t('employee.portalDesc') ?? t('employee.portal')}</p>
                </div>

                {/* 个人档案卡：工号/入职日期/职位/用工类型（只读，由 HR 维护） */}
                {profile && (
                    <div className="mb-8 hqb-card p-5">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                                <BadgeCheck size={18} className="text-indigo-600" />
                                {t('employee.profileCard') ?? "My Profile"}
                            </h2>
                        </div>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                            {[
                                { label: t('hr.employees.employeeid') ?? "Employee ID", value: profile.employeeid ?? "-" },
                                { label: t('hr.employees.dateofjoining') ?? "Date of Joining", value: profile.dateofjoining ? new Date(profile.dateofjoining).toLocaleDateString() : "-" },
                                { label: t('hr.employees.position') ?? "Position", value: profile.position ?? "-" },
                                { label: t('hr.employees.employmenttype') ?? "Employment Type", value: profile.employmenttype ?? "-" },
                            ].map(({ label, value }) => (
                                <div key={label}>
                                    <p className="text-xs text-slate-500">{label}</p>
                                    <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">{value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 个人数据概览 */}
                {profile && (
                    <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[
                            { label: t('employee.myAttendance'), value: profile.attendance?.attendancelog?.length ?? 0, icon: CalendarDays },
                            { label: t('employee.mySalary'), value: profile.salary?.length ?? 0, icon: Wallet },
                            { label: t('employee.notices'), value: profile.notice?.length ?? 0, icon: Megaphone },
                            { label: t('employee.myLeave'), value: profile.leaverequest?.length ?? 0, icon: CalendarClock },
                        ].map(({ label, value, icon: Icon }) => (
                            <div key={label} className="hqb-card flex items-center gap-3 p-4">
                                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><Icon size={19} /></span>
                                <div><p className="text-xl font-bold text-slate-900">{value}</p><p className="truncate text-xs text-slate-500">{label}</p></div>
                            </div>
                        ))}
                    </div>
                )}

                {/* 最新公告：直接平铺在仪表盘 */}
                {profile?.notice?.length > 0 && (
                    <section className="mb-8">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                                <Megaphone size={19} className="text-amber-500" />
                                {t('employee.latestNotices') ?? t('employee.notices')}
                            </h2>
                            <a href="/auth/employee/notice" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                                {t('common.viewAll') ?? t('common.view')} →
                            </a>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {(Array.isArray(profile.notice) ? profile.notice : [])
                                .slice()
                                .sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0))
                                .slice(0, 3)
                                .map((n, i) => (
                                    <a key={n._id ?? i} href="/auth/employee/notice" className="hqb-card block p-5 transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
                                        <div className="mb-2 flex items-start justify-between gap-2">
                                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${i === 0 ? "bg-indigo-50 text-indigo-600" : "bg-slate-100 text-slate-500"}`}>
                                                <Megaphone size={17} />
                                            </span>
                                            <span className="text-[11px] text-slate-400">{n.createdAt ? new Date(n.createdAt).toLocaleDateString() : "-"}</span>
                                        </div>
                                        <h3 className="truncate text-sm font-bold text-slate-900">{n.title}</h3>
                                        <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-500">{n.content}</p>
                                    </a>
                                ))}
                        </div>
                    </section>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label={t('employee.portal.access')}>
                    {portalLinks.map(({ to, title, description, icon, tone }) => (
                        <LinkCard key={to} to={to} title={title} description={description} icon={icon} tone={tone} />
                    ))}
                </div>
            </main>
        </div>
    )
}
