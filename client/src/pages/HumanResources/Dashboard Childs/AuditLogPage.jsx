import { useEffect, useState } from "react"
import { ShieldCheck } from "lucide-react"
import { useI18n } from "../../../i18n/index.jsx"

// HR 审计日志：只读展示关键操作留痕（谁、何时、对什么、做了什么）
export const AuditLogPage = () => {
    const { t } = useI18n()
    const [logs, setLogs] = useState([])
    const [page, setPage] = useState(1)
    const [pages, setPages] = useState(1)
    const [actionFilter, setActionFilter] = useState("")
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        setLoading(true)
        const qs = new URLSearchParams({ page: String(page), limit: "20" })
        if (actionFilter) qs.set("action", actionFilter)
        fetch(`/api/v1/audit-logs?${qs.toString()}`, { credentials: "include" })
            .then((r) => r.json())
            .then((d) => {
                setLogs(d.data ?? [])
                setPages(d.pagination?.pages ?? 1)
            })
            .catch(() => setLogs([]))
            .finally(() => setLoading(false))
    }, [page, actionFilter])

    const actionColor = {
        create: "bg-emerald-50 text-emerald-700",
        update: "bg-sky-50 text-sky-700",
        delete: "bg-rose-50 text-rose-700",
        approve: "bg-emerald-50 text-emerald-700",
        reject: "bg-rose-50 text-rose-700",
        export: "bg-amber-50 text-amber-700"
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><ShieldCheck size={22} /></span>
                <div>
                    <h1 className="text-xl font-bold text-slate-900">{t('hr.auditLog.title')}</h1>
                    <p className="text-xs text-slate-500">{t('hr.auditLog.subtitle')}</p>
                </div>
            </div>

            <section className="hqb-card p-6">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                    <select
                        value={actionFilter}
                        onChange={(e) => { setActionFilter(e.target.value); setPage(1) }}
                        className="hqb-input w-auto"
                    >
                        <option value="">{t('hr.auditLog.allActions')}</option>
                        {["create", "update", "delete", "approve", "reject", "export"].map((a) => (
                            <option key={a} value={a}>{a}</option>
                        ))}
                    </select>
                </div>

                {loading ? (
                    <p className="text-slate-500">{t('common.loading')}</p>
                ) : logs.length === 0 ? (
                    <p className="text-sm text-slate-400">{t('common.nodata')}</p>
                ) : (
                    <ul className="divide-y divide-slate-100">
                        {logs.map((l) => (
                            <li key={l._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${actionColor[l.action] || "bg-slate-100 text-slate-600"}`}>{l.action}</span>
                                    <span className="text-sm font-medium text-slate-800">{l.entityType}</span>
                                    <span className="truncate text-xs text-slate-500">{l.entityLabel || l.entityID || ""} {l.detail ? `· ${l.detail}` : ""}</span>
                                </div>
                                <div className="text-xs text-slate-500">
                                    <span className="font-medium text-slate-700">{l.actorName || "-"}</span>
                                    <span className="ml-3">{new Date(l.createdAt).toLocaleString()}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                {pages > 1 && (
                    <div className="mt-4 flex items-center justify-between">
                        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="hqb-btn-secondary text-xs disabled:opacity-40">{t('common.prev')}</button>
                        <span className="text-xs text-slate-500">{page} / {pages}</span>
                        <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="hqb-btn-secondary text-xs disabled:opacity-40">{t('common.next')}</button>
                    </div>
                )}
            </section>
        </div>
    )
}
