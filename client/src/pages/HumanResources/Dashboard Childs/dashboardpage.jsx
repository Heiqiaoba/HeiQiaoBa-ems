import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Users, Building2, CalendarClock, ClipboardList } from "lucide-react"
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
    }, [])

    if (DashboardState.isLoading) return <Loading />

    const data = DashboardState.data ?? {}
    const notices = Array.isArray(data.notices) ? data.notices : []

    const stats = [
        { key: "employees", label: t('hr.stat.employees'), icon: Users, tone: "indigo", path: "/HR/dashboard/employees" },
        { key: "departments", label: t('hr.stat.departments'), icon: Building2, tone: "sky", path: "/HR/dashboard/departments" },
        { key: "leaves", label: t('hr.stat.leaves'), icon: CalendarClock, tone: "amber", path: "/HR/dashboard/leaves" },
        { key: "requestes", label: t('hr.stat.requests'), icon: ClipboardList, tone: "violet", path: "/HR/dashboard/requests" },
    ]

    return (
        <div className="hqb-page">
            <PageHeader title={t('nav.dashboard') ?? t('hr.balanceChart')} subtitle={t('employee.portal')} />

            {/* 统计卡片 */}
            <div className="hqb-grid-stats">
                {stats.map(({ key, label, icon, tone, path }) => (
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
                        <a href="/HR/dashboard/notices" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                            {t('common.view')} →
                        </a>
                    </div>
                    <div className="hqb-card-body flex-1">
                        {notices.length === 0 ? (
                            <EmptyState message={t('common.nodata')} />
                        ) : (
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
        </div>
    )
}
