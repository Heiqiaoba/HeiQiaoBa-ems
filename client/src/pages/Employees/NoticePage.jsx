import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, Megaphone, Search, CalendarDays, UserRound, Pin } from "lucide-react"
import { apiService } from "@/redux/apis/APIService"
import { APIsEndPoints } from "@/redux/apis/APIsEndpoints"
import { LogoutButton } from "@/components/common/LogoutButton.jsx"
import { ChangePassword } from "@/components/common/ChangePassword.jsx"
import { LangSwitch } from "@/components/common/LangSwitch.jsx"
import { useI18n } from "../../i18n/index.jsx"
import { PageHeader, EmptyState, StatusBadge } from "../../components/common/ui-kit.jsx"

const fmtDate = (v) => v ? new Date(v).toLocaleString(undefined, { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }) : "-"
const personName = (p) => p ? `${p.firstname ?? ""} ${p.lastname ?? ""}`.trim() || "-" : "-"

export const NoticePage = () => {
    const { t } = useI18n()
    const navigate = useNavigate()
    const [notices, setNotices] = useState([])
    const [loading, setLoading] = useState(true)
    const [query, setQuery] = useState("")
    const [audience, setAudience] = useState("all")
    const [expanded, setExpanded] = useState(null)
    const [readIds, setReadIds] = useState(() => new Set())

    const markRead = (id) => {
        if (!id || readIds.has(id)) return
        setReadIds((prev) => new Set(prev).add(id))
        apiService.post("/api/v1/notice/mark-read", { noticeID: id }, { withCredentials: true }).catch(() => {})
    }

    useEffect(() => {
        let cancelled = false
        apiService.get(APIsEndPoints.PROFILE, { withCredentials: true })
            .then((res) => {
                if (cancelled) return
                const raw = res?.data?.data?.notice
                const list = Array.isArray(raw) ? raw : (raw && typeof raw === "object" ? [raw] : [])
                setNotices(list.sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0)))
            })
            .catch((err) => { if (!cancelled && err?.response?.status === 401) navigate("/auth/employee/login") })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [navigate])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return notices.filter((n) => {
            const matchQ = !q || (n.title ?? "").toLowerCase().includes(q) || (n.content ?? "").toLowerCase().includes(q)
            const matchAud = audience === "all" || n.audience === audience
            return matchQ && matchAud
        })
    }, [notices, query, audience])

    const audiences = [...new Set(notices.map((n) => n.audience).filter(Boolean))]

    return (
        <div className="hqb-app-canvas">
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <button onClick={() => navigate("/auth/employee/employee-dashboard")} className="hqb-btn-ghost gap-1.5"><ArrowLeft size={16} /> {t('employee.portal')}</button>
                    <div className="flex items-center gap-2"><LangSwitch /><ChangePassword role="employee" /><LogoutButton role="employee" /></div>
                </div>
            </header>

            <main className="hqb-page">
                <PageHeader title={t('employee.notices')} subtitle={t('employee.readonly.notice')} />

                {/* 工具栏 */}
                <div className="mb-5 flex flex-wrap items-center gap-2">
                    <div className="relative w-full max-w-xs">
                        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('common.search')} className="hqb-input pl-9" />
                    </div>
                    <button onClick={() => setAudience("all")} className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${audience === "all" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{t('common.all')}</button>
                    {audiences.map((a) => (
                        <button key={a} onClick={() => setAudience(a)} className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${audience === a ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{a}</button>
                    ))}
                </div>

                {loading ? (
                    <div className="hqb-card p-8 text-center text-slate-500">{t('common.loading')}</div>
                ) : filtered.length === 0 ? (
                    <div className="hqb-card"><EmptyState icon={Megaphone} message={t('employee.empty.notice') ?? t('common.nodata')} /></div>
                ) : (
                    <div className="space-y-4">
                        {filtered.map((n, i) => {
                            const isOpen = expanded === (n._id ?? i)
                            const long = (n.content ?? "").length > 120
                            return (
                                <article key={n._id ?? i} className="hqb-card overflow-hidden transition-shadow hover:shadow-md">
                                    {/* 顶部彩条：置顶感 */}
                                    <div className={`h-1 w-full ${i === 0 ? "bg-gradient-to-r from-indigo-500 to-violet-500" : "bg-gradient-to-r from-slate-200 to-slate-100"}`} />
                                    <div className="p-5 sm:p-6">
                                        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                                            <div className="flex items-start gap-3">
                                                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${i === 0 ? "bg-indigo-50 text-indigo-600" : "bg-slate-100 text-slate-500"}`}>
                                                    {i === 0 ? <Pin size={19} /> : <Megaphone size={19} />}
                                                </span>
                                                <div>
                                                    <h2 className="text-base font-bold text-slate-900 sm:text-lg">{n.title}</h2>
                                                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                                                        <span className="inline-flex items-center gap-1"><CalendarDays size={12} />{fmtDate(n.createdAt)}</span>
                                                        <span className="inline-flex items-center gap-1"><UserRound size={12} />{personName(n.createdby)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            {n.audience && <StatusBadge status={n.audience === "Department-Specific" ? "info" : "neutral"} label={n.audience} />}
                                            <StatusBadge status={readIds.has(n._id) || n._isread ? "active" : "pending"} label={readIds.has(n._id) || n._isread ? t('common.read') : t('common.unread')} />
                                        </div>

                                        <p className={`whitespace-pre-wrap text-sm leading-relaxed text-slate-700 ${isOpen ? "" : "line-clamp-3"}`}>{n.content}</p>

                                        {long && (
                                            <button onClick={() => { setExpanded(isOpen ? null : (n._id ?? i)); if (!isOpen) markRead(n._id) }} className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-700">
                                                {isOpen ? t('common.collapse') ?? "收起" : t('common.expand') ?? "展开全文"} {isOpen ? "↑" : "↓"}
                                            </button>
                                        )}
                                    </div>
                                </article>
                            )
                        })}
                    </div>
                )}
            </main>
        </div>
    )
}
