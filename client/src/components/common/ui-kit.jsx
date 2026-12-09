// 现代 SaaS 通用 UI 组件（hqb- 前缀）。
// 统一页面头部、统计卡片、状态徽章、空状态，供各页面复用，保证视觉一致。
import { ArrowUpRight } from "lucide-react"
import { ExportButton } from "./ExportButton.jsx"

/** 页面头部：标题 + 副标题 + 右侧操作区 */
export const PageHeader = ({ title, subtitle, actions, exportColumns, exportRows, exportName }) => (
    <div className="hqb-page-header">
        <div>
            <h1 className="hqb-page-title">{title}</h1>
            {subtitle && <p className="hqb-page-subtitle">{subtitle}</p>}
        </div>
        {(actions || exportColumns) && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
                {actions}
                {exportColumns && <ExportButton columns={exportColumns} rows={exportRows ?? []} fileName={exportName ?? "export"} />}
            </div>
        )}
    </div>
)

/** 统计卡片 */
export const StatCard = ({ label, value, icon: Icon, tone = "indigo", hint }) => {
    const tones = {
        indigo: "bg-indigo-50 text-indigo-600",
        emerald: "bg-emerald-50 text-emerald-600",
        amber: "bg-amber-50 text-amber-600",
        sky: "bg-sky-50 text-sky-600",
        rose: "bg-rose-50 text-rose-600",
        violet: "bg-violet-50 text-violet-600",
    }
    return (
        <div className="hqb-stat-card">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="hqb-stat-label">{label}</p>
                    <p className="hqb-stat-value">{value ?? 0}</p>
                    {hint && <p className="mt-1 truncate text-xs text-slate-400">{hint}</p>}
                </div>
                {Icon && (
                    <span className={`hqb-stat-icon ${tones[tone] ?? tones.indigo}`}>
                        <Icon size={22} strokeWidth={2} />
                    </span>
                )}
            </div>
        </div>
    )
}

/** 状态徽章：自动把常见状态映射到语义色 */
export const StatusBadge = ({ status, label }) => {
    const value = String(status ?? "").toLowerCase()
    let cls = "hqb-badge-neutral"
    if (["approved", "paid", "present", "completed", "active", "verified"].includes(value)) cls = "hqb-badge-success"
    else if (["pending", "delayed", "not specified", "notspecified"].includes(value)) cls = "hqb-badge-warning"
    else if (["rejected", "denied", "absent", "canceled", "cancelled"].includes(value)) cls = "hqb-badge-danger"
    else if (["conduct-interview", "interview completed", "hr-admin", "employee"].includes(value)) cls = "hqb-badge-info"
    return <span className={cls}>{label ?? status ?? "-"}</span>
}

/** 空状态 */
export const EmptyState = ({ icon: Icon, message }) => (
    <div className="hqb-empty">
        {Icon && <Icon size={32} strokeWidth={1.5} className="text-slate-300" />}
        <p className="text-sm">{message}</p>
    </div>
)

/** 链接卡片（员工端入口等） */
export const LinkCard = ({ to, title, description, icon: Icon, tone = "indigo" }) => {
    const tones = {
        indigo: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100",
        emerald: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100",
        amber: "bg-amber-50 text-amber-600 group-hover:bg-amber-100",
        violet: "bg-violet-50 text-violet-600 group-hover:bg-violet-100",
        sky: "bg-sky-50 text-sky-600 group-hover:bg-sky-100",
    }
    return (
        <a href={to} className="hqb-card group block p-6 transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
            <div className="flex items-start justify-between gap-4">
                <span className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${tones[tone] ?? tones.indigo}`}>
                    {Icon && <Icon size={24} strokeWidth={2} />}
                </span>
                <ArrowUpRight size={18} className="text-slate-300 transition-colors group-hover:text-indigo-500" />
            </div>
            <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
            <p className="mt-1 text-sm text-slate-500">{description}</p>
        </a>
    )
}
