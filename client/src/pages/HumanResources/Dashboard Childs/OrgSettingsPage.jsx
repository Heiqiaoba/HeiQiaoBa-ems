import { useEffect, useState } from "react"
import { CalendarDays, Plus, Trash2, Save } from "lucide-react"
import { apiService } from "@/redux/apis/APIService"
import { useI18n } from "../../../i18n/index.jsx"
const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]

// HR 组织设置：每周工作日 + 节假日管理（节假日自动同步企业日历）
export const OrgSettingsPage = () => {
    const { t } = useI18n()
    const [workdays, setWorkdays] = useState([1, 2, 3, 4, 5])
    const [holidays, setHolidays] = useState([])
    const [form, setForm] = useState({ name: "", date: "" })
    const [notice, setNotice] = useState("")
    const [loading, setLoading] = useState(true)

    const flash = (text) => {
        setNotice(text)
        setTimeout(() => setNotice(""), 4000)
    }

    useEffect(() => {
        apiService.get("/api/v1/org-settings", { withCredentials: true })
            .then((res) => {
                const d = res.data?.data
                if (d) {
                    setWorkdays(d.workdays ?? [1, 2, 3, 4, 5])
                    setHolidays(d.holidays ?? [])
                }
            })
            .catch(() => flash(t('common.error')))
            .finally(() => setLoading(false))
    }, [])

    const toggleDay = (day) => {
        setWorkdays((prev) => prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort())
    }

    const saveWorkdays = async () => {
        try {
            const res = await apiService.patch("/api/v1/org-settings/workdays", { workdays }, { withCredentials: true })
            setWorkdays(res.data?.data?.workdays ?? workdays)
            flash(t('hr.orgSettings.saved'))
        } catch (err) {
            flash(err?.response?.data?.message || t('common.error'))
        }
    }

    const addHoliday = async (e) => {
        e.preventDefault()
        if (!form.name || !form.date) return
        try {
            const res = await apiService.post("/api/v1/org-settings/holidays", form, { withCredentials: true })
            setHolidays(res.data?.data ?? [])
            setForm({ name: "", date: "" })
            flash(t('hr.orgSettings.holidayAdded'))
        } catch (err) {
            flash(err?.response?.data?.message || t('common.error'))
        }
    }

    const removeHoliday = async (date) => {
        try {
            const res = await apiService.delete(`/api/v1/org-settings/holidays/${date}`, { withCredentials: true })
            setHolidays(res.data?.data ?? [])
            flash(t('hr.orgSettings.holidayRemoved'))
        } catch (err) {
            flash(err?.response?.data?.message || t('common.error'))
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><CalendarDays size={22} /></span>
                <div>
                    <h1 className="text-xl font-bold text-slate-900">{t('hr.orgSettings.title')}</h1>
                    <p className="text-xs text-slate-500">{t('hr.orgSettings.subtitle')}</p>
                </div>
            </div>

            {notice && <div className="rounded-lg bg-indigo-50 px-4 py-2 text-sm text-indigo-700">{notice}</div>}

            {loading ? (
                <p className="text-slate-500">{t('common.loading')}</p>
            ) : (
                <>
                    {/* 工作日 */}
                    <section className="hqb-card p-6">
                        <h2 className="mb-4 text-base font-bold text-slate-900">{t('hr.orgSettings.workdays')}</h2>
                        <div className="flex flex-wrap gap-2">
                            {DAY_KEYS.map((key, day) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => toggleDay(day)}
                                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${workdays.includes(day) ? "bg-indigo-600 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
                                >
                                    {t(`common.day.${key}`)}
                                </button>
                            ))}
                        </div>
                        <button onClick={saveWorkdays} className="hqb-btn-primary mt-4"><Save size={15} /> {t('common.save')}</button>
                    </section>

                    {/* 节假日 */}
                    <section className="hqb-card p-6">
                        <h2 className="mb-4 text-base font-bold text-slate-900">{t('hr.orgSettings.holidays')}</h2>
                        <form onSubmit={addHoliday} className="mb-4 flex flex-wrap items-end gap-2">
                            <div className="grow">
                                <label className="hqb-label" htmlFor="holiday-name">{t('hr.orgSettings.holidayName')}</label>
                                <input id="holiday-name" className="hqb-input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
                            </div>
                            <div>
                                <label className="hqb-label" htmlFor="holiday-date">{t('hr.orgSettings.holidayDate')}</label>
                                <input id="holiday-date" type="date" className="hqb-input" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} required />
                            </div>
                            <button type="submit" className="hqb-btn-primary"><Plus size={15} /> {t('common.add')}</button>
                        </form>
                        {holidays.length === 0 ? (
                            <p className="text-sm text-slate-400">{t('common.nodata')}</p>
                        ) : (
                            <ul className="divide-y divide-slate-100">
                                {holidays.map((h) => (
                                    <li key={h.date} className="flex items-center justify-between py-2">
                                        <div>
                                            <span className="text-sm font-medium text-slate-800">{h.name}</span>
                                            <span className="ml-3 text-xs text-slate-500">{new Date(h.date).toISOString().slice(0, 10)}</span>
                                        </div>
                                        <button onClick={() => removeHoliday(h.date.slice(0, 10))} className="hqb-btn-danger text-xs" title={t('common.delete')}><Trash2 size={13} /></button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </>
            )}
        </div>
    )
}
