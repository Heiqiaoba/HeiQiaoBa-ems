import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import {
    Users, Building2, CalendarClock, ClipboardList, BriefcaseBusiness,
    UserSearch, CalendarCheck, ShieldCheck, Clock3, CheckCircle2, Wallet,
} from "lucide-react"
import { HandleGetDashboard } from "../../../redux/Thunks/DashboardThunk.js"
import { Loading } from "../../../components/common/loading.jsx"
import { useI18n } from "../../../i18n/index.jsx"
import { PageHeader, StatCard, EmptyState } from "../../../components/common/ui-kit.jsx"
import { SalaryChart } from "../../../components/common/Dashboard/salarychart.jsx"

export const HRDashboardPage = () => {
    const { t } = useI18n()
    const DashboardState = useSelector((state) => state.dashboardreducer)
    const dispatch = useDispatch()

    useEffect(() => {
        dispatch(HandleGetDashboard({ apiroute: "GETDATA" }))
    }, [dispatch])

    if (DashboardState.isLoading) return <Loading />

    const data = DashboardState.data ?? {}
    const notices = Array.isArray(data.notices) ? data.notices : []

    const primaryStats = [
        { key: "employees", label: t('hr.stat.employees'), icon: Users, tone: "indigo", path: "/HR/dashboard/employees" },
        { key: "departments", label: t('hr.stat.departments'), icon: Building2, tone: "sky", path: "/HR/dashboard/departments" },
        { key: "pendingLeaves", label: t('hr.pendingLeaves') ?? t('hr.stat.leaves'), icon: CalendarClock, tone: "amber", path: "/HR/dashboard/leaves" },
        { key: "pendingRequests", label: t('hr.pendingRequests') ?? t('hr.stat.requests'), icon: ClipboardList, tone: "violet", path: "/HR/dashboard/requests" },
    ]
    const secondaryStats = [
        { key: "recruitments", label: t('nav.recruitment'), icon: BriefcaseBusiness, tone: "indigo", path: "/HR/dashboard/recruitment" },
        { key: "applicants", label: t('hr.applicants') ?? t('nav.recruitment'), icon: UserSearch, tone: "sky", path: "/HR/dashboard/recruitment" },
        { key: "interviews", label: t('nav.interviews'), icon: CalendarCheck, tone: "amber", path: "/HR/dashboard/interviews" },
        { key: "hrCount", label: t('nav.hrProfiles'), icon: ShieldCheck, tone: "violet", path: "/HR/dashboard/hr-profiles" },
    ]
    const highlights = [
        { key: "verifiedEmployees", label: t('hr.verified'), icon: CheckCircle2, tone: "text-emerald-600" },
        { key: "paidSalaries", label: t('hr.salary.status'), icon: Wallet, tone: "text-indigo-600" },
        { key: "leaves", label: t('hr.stat.leaves'), icon: CalendarClock, tone: "text-amber-600" },
        { key: "requestes", label: t('hr.stat.requests'), icon: Clock3, tone: "text-violet-600" },
    ]

    return (
        <div className="hqb-page">
            <PageHeader title={t('nav.dashboard')} subtitle={t('employee.portal')} />

            {/* 核心指标 */}
            <div className="hqb-grid-stats">
                {primaryStats.map(({ key, label, icon, tone, path }) => (
                    <a key={key} href={path} className="block transition-transform hover:-translate-y-0.5">
                        <StatCard label={label} value={data[key]} icon={icon} tone={tone} />
                    </a>
                ))}
            </div>

            {/* 运营概览 */}
            <div className="mb-3 mt-8 flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-500">{t('hr.dashboard.overview') ?? "Overview"}</h2>
                <span className="h-px flex-1 bg-slate-200" />
            </div>
            <div className="hqb-grid-stats">
                {secondaryStats.map(({ key, label, icon, tone, path }) => (
                    <a key={key} href={path} className="block transition-transform hover:-translate-y-0.5">
                        <StatCard label={label} value={data[key]} icon={icon} tone={tone} />
                    </a>
                ))}
            </div>

            {/* 图表 + 公告 */}
            <div className="hqb-grid-2 mt-6">
                <div className="hqb-card">
                    <SalaryChart balancedata={data} />
                </div>
                <div className="hqb-card flex flex-col">
                    <div className="hqb-card-header">
                        <h2 className="hqb-card-title">{t('hr.recentNotices')}</h2>
                        <a href="/HR/dashboard/notices" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">{t('common.view')} →</a>
                    </div>
                    <div className="hqb-card-body flex-1">
                        {notices.length === 0 ? <EmptyState message={t('common.nodata')} /> : (
                            <ul className="divide-y divide-slate-100">
                                {notices.slice(0, 6).map((notice, index) => (
                                    <li key={notice?._id ?? index} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-slate-800">{notice.title}</p>
                                            <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">{notice.content}</p>
                                        </div>
                                        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                                            {notice.createdby ? `${notice.createdby.firstname ?? ""} ${notice.createdby.lastname ?? ""}`.trim() : "-"}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            {/* 快捷数据条 */}
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {highlights.map(({ key, label, icon: Icon, tone }) => (
                    <div key={key} className="hqb-card flex items-center gap-3 p-4">
                        <Icon size={20} className={tone} />
                        <div>
                            <p className="text-lg font-bold text-slate-900">{data[key] ?? 0}</p>
                            <p className="truncate text-xs text-slate-500">{label}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
