// 考勤月历热力图：按月展示每日状态（出勤绿 / 缺勤红 / 未指定灰），可切换月份。
import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useI18n } from "@/i18n/index.jsx"

const STATUS_STYLE = {
    Present: "bg-emerald-100 text-emerald-700 ring-emerald-200",
    Absent: "bg-rose-100 text-rose-700 ring-rose-200",
    "Not Specified": "bg-slate-100 text-slate-500 ring-slate-200",
}
const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"]

export const AttendanceCalendar = ({ logs }) => {
    const { t } = useI18n()
    const [offset, setOffset] = useState(0)
    const { days, label, counts } = useMemo(() => {
        const base = new Date()
        const first = new Date(base.getFullYear(), base.getMonth() + offset, 1)
        const year = first.getFullYear()
        const month = first.getMonth()
        const total = new Date(year, month + 1, 0).getDate()
        const leading = first.getDay()

        const logMap = new Map()
        ;(Array.isArray(logs) ? logs : []).forEach((l) => {
            const d = l.logdate ? new Date(l.logdate) : null
            if (d && d.getFullYear() === year && d.getMonth() === month) {
                logMap.set(d.getDate(), l.logstatus)
            }
        })

        const cells = [...Array(leading).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)]
        const c = { Present: 0, Absent: 0, "Not Specified": 0 }
        logMap.forEach((s) => { if (c[s] !== undefined) c[s] += 1 })
        return {
            days: cells.map((day) => ({ day, status: day ? logMap.get(day) : null })),
            label: `${year}-${String(month + 1).padStart(2, "0")}`,
            counts: c,
        }
    }, [logs, offset])

    return (
        <div className="hqb-card p-5">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">{t('employee.attendanceCalendar') ?? "Attendance Calendar"}</h2>
                <div className="flex items-center gap-2">
                    <button onClick={() => setOffset(offset - 1)} className="hqb-btn-secondary h-8 px-2"><ChevronLeft size={15} /></button>
                    <span className="min-w-[80px] text-center text-sm font-semibold text-slate-700">{label}</span>
                    <button onClick={() => setOffset(offset + 1)} className="hqb-btn-secondary h-8 px-2"><ChevronRight size={15} /></button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
                {WEEKDAYS.map((w) => <div key={w} className="pb-1 text-xs font-medium text-slate-400">{w}</div>)}
                {days.map(({ day, status }, i) => (
                    <div
                        key={i}
                        title={day ? `${label}-${String(day).padStart(2, "0")}: ${status ?? "-"}` : ""}
                        className={`flex aspect-square items-center justify-center rounded-lg text-xs font-semibold ring-1 ${
                            day ? (STATUS_STYLE[status] ?? "bg-white text-slate-400 ring-slate-200") : "bg-transparent ring-0"
                        }`}
                    >
                        {day ?? ""}
                    </div>
                ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                {[
                    { k: "Present", label: t('employee.present') ?? "Present" },
                    { k: "Absent", label: t('employee.absent') ?? "Absent" },
                    { k: "Not Specified", label: t('employee.notSpecified') ?? "Not Specified" },
                ].map(({ k, label: l }) => (
                    <span key={k} className="flex items-center gap-1.5">
                        <span className={`h-3 w-3 rounded ring-1 ${STATUS_STYLE[k]}`} /> {l} {counts[k]}
                    </span>
                ))}
            </div>
        </div>
    )
}
