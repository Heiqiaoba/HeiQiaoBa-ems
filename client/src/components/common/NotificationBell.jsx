import { useEffect, useRef, useState } from "react"
import { Bell, Check } from "lucide-react"
import { apiService } from "@/redux/apis/APIService"
import { useI18n } from "../../i18n/index.jsx"

// 员工端顶栏通知铃铛：30s 轮询未读数，下拉显示最近 20 条，可单条/全部已读
export const NotificationBell = () => {
    const { t, lang } = useI18n()
    const [open, setOpen] = useState(false)
    const [items, setItems] = useState([])
    const [unread, setUnread] = useState(0)
    const boxRef = useRef(null)

    const load = async () => {
        try {
            const res = await apiService.get("/api/v1/notification/my", { withCredentials: true })
            setItems(res.data?.data ?? [])
            setUnread(res.data?.unread ?? 0)
        } catch {
            /* 静默失败：铃铛不打扰主流程 */
        }
    }

    useEffect(() => {
        load()
        const timer = setInterval(load, 30000)
        return () => clearInterval(timer)
    }, [])

    useEffect(() => {
        const onClick = (e) => {
            if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
        }
        document.addEventListener("mousedown", onClick)
        return () => document.removeEventListener("mousedown", onClick)
    }, [])

    const markRead = async (id) => {
        await apiService.post("/api/v1/notification/read", { notificationID: id }, { withCredentials: true })
        load()
    }

    const markAll = async () => {
        await apiService.post("/api/v1/notification/read-all", {}, { withCredentials: true })
        load()
    }

    const typeLabel = (n) => {
        const key = `employee.notif.type.${n.type}`
        const label = t(key)
        return label === key ? n.type : label
    }

    const timeStr = (d) => new Date(d).toLocaleString(lang === "zh" ? "zh-CN" : "en-US", { dateStyle: "short", timeStyle: "short" })

    return (
        <div className="relative" ref={boxRef}>
            <button
                type="button"
                aria-label={t('employee.notif.bell')}
                onClick={() => setOpen((o) => !o)}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
            >
                <Bell size={16} />
                {unread > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                        {unread > 99 ? "99+" : unread}
                    </span>
                )}
            </button>
            {open && (
                <div className="absolute right-0 z-30 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                    <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
                        <span className="text-xs font-semibold text-slate-700">{t('employee.notif.title')}</span>
                        {unread > 0 && (
                            <button type="button" onClick={markAll} className="flex items-center gap-1 text-xs text-indigo-600 hover:underline">
                                <Check size={12} />{t('employee.notif.markAll')}
                            </button>
                        )}
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                        {items.length === 0 ? (
                            <div className="px-3 py-6 text-center text-xs text-slate-400">{t('common.nodata')}</div>
                        ) : items.slice(0, 20).map((n) => (
                            <button
                                type="button"
                                key={n._id}
                                onClick={() => { if (!n.isread) markRead(n._id); }}
                                className={`block w-full border-b border-slate-50 px-3 py-2 text-left transition hover:bg-slate-50 ${n.isread ? "opacity-60" : "bg-indigo-50/40"}`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="truncate text-xs font-medium text-slate-800">{n.title}</span>
                                    <span className="shrink-0 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">{typeLabel(n)}</span>
                                </div>
                                {n.body && <div className="mt-0.5 truncate text-xs text-slate-500">{n.body}</div>}
                                <div className="mt-0.5 text-[10px] text-slate-400">{timeStr(n.createdAt)}</div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
