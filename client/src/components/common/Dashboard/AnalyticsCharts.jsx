// 仪表盘深化图表：部门人数分布（横向条）、考勤状态分布（环形）、招聘漏斗（纵向条）。
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts"
import { Building2, CalendarCheck, UserSearch } from "lucide-react"
import { useI18n } from "../../../i18n/index.jsx"
import { EmptyState } from "../ui-kit.jsx"

const COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#a855f7", "#0ea5e9", "#f43f5e"]

const ChartCard = ({ title, icon: Icon, children }) => (
    <div className="hqb-card flex flex-col">
        <div className="hqb-card-header">
            <div className="flex items-center gap-2">
                <Icon size={17} className="text-indigo-500" />
                <h2 className="hqb-card-title">{title}</h2>
            </div>
        </div>
        <div className="hqb-card-body h-[240px]">{children}</div>
    </div>
)

export const AnalyticsCharts = ({ data }) => {
    const { t } = useI18n()
    const dept = (data?.departmentDistribution ?? []).map((d) => ({ name: d.name, count: d.count }))
    const att = (data?.attendanceStats ?? []).map((a) => ({ name: a._id, value: a.count }))
    const funnel = (data?.applicantFunnel ?? []).map((a) => ({ name: a._id, count: a.count }))

    return (
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
            <ChartCard title={t('hr.dashboard.deptDist') ?? "Department Distribution"} icon={Building2}>
                {dept.length === 0 ? <EmptyState message={t('common.nodata')} /> : (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={dept} layout="vertical" margin={{ left: 10, right: 20 }}>
                            <XAxis type="number" hide />
                            <YAxis type="category" dataKey="name" width={60} tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                            <Tooltip cursor={{ fill: "#f1f5f9" }} contentStyle={{ borderRadius: 10, border: "1px solid #e2e8f0" }} />
                            <Bar dataKey="count" radius={[0, 6, 6, 0]} fill="#6366f1" />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </ChartCard>

            <ChartCard title={t('hr.dashboard.attDist') ?? "Attendance Overview"} icon={CalendarCheck}>
                {att.length === 0 ? <EmptyState message={t('common.nodata')} /> : (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={att} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3} label={{ fontSize: 11 }}>
                                {att.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #e2e8f0" }} />
                            <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                        </PieChart>
                    </ResponsiveContainer>
                )}
            </ChartCard>

            <ChartCard title={t('hr.dashboard.recruitFunnel') ?? "Recruitment Funnel"} icon={UserSearch}>
                {funnel.length === 0 ? <EmptyState message={t('common.nodata')} /> : (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={funnel} margin={{ left: 0, right: 10 }}>
                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} interval={0} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                            <Tooltip cursor={{ fill: "#f1f5f9" }} contentStyle={{ borderRadius: 10, border: "1px solid #e2e8f0" }} />
                            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                                {funnel.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </ChartCard>
        </div>
    )
}
