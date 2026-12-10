import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, Sparkles } from "lucide-react"
import { apiService } from "@/redux/apis/APIService"
import { APIsEndPoints } from "@/redux/apis/APIsEndpoints"
import { splitRecords } from "./readOnlyData"
import { useI18n } from "@/i18n/index.jsx"
import { LogoutButton } from "../common/LogoutButton.jsx"
import { ChangePassword } from "../common/ChangePassword.jsx"
import { LangSwitch } from "../common/LangSwitch.jsx"
import { EmptyState } from "../common/ui-kit.jsx"

/**
 * 员工端只读页面通用容器：调用 PROFILE 接口，401 跳登录，展示关联记录表格。
 */
export const ReadOnlyPanel = ({
    title, subtitle, icon, field, columns, rowsFromRecords, emptyHint, extraContent, rowActions,
}) => {
    const { t } = useI18n()
    const navigate = useNavigate()
    const [records, setRecords] = useState([])
    const [fullData, setFullData] = useState({})
    const [idCount, setIdCount] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        let cancelled = false
        const loadProfile = async () => {
            setLoading(true)
            setError("")
            try {
                const response = await apiService.get(APIsEndPoints.PROFILE, { withCredentials: true })
                if (cancelled) return
                const data = response?.data?.data ?? {}
                setFullData(data)
                const result = splitRecords(data?.[field])
                setRecords(result.objects)
                setIdCount(result.idCount)
            } catch (requestError) {
                if (cancelled) return
                if (requestError?.response?.status === 401) {
                    navigate("/auth/employee/login")
                    return
                }
                setError(t('employee.readonly.loadError'))
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        loadProfile()
        return () => { cancelled = true }
    }, [field, navigate, t])

    const rows = rowsFromRecords ? rowsFromRecords(records, t) : records

    return (
        <div className="hqb-app-canvas">
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <button onClick={() => navigate("/auth/employee/employee-dashboard")} className="hqb-btn-ghost gap-1.5">
                        <ArrowLeft size={16} /> {t('employee.portal')}
                    </button>
                    <div className="flex items-center gap-2">
                        <LangSwitch />
                        <ChangePassword role="employee" />
                        <LogoutButton role="employee" />
                    </div>
                </div>
            </header>

            <main className="hqb-page">
                <div className="mb-6 flex items-center gap-4">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-3xl" aria-hidden="true">{icon}</span>
                    <div>
                        <h1 className="hqb-page-title">{title}</h1>
                        <p className="hqb-page-subtitle">{subtitle}</p>
                    </div>
                    <button onClick={() => navigate("/auth/employee/self-service")} className="hqb-btn-primary ml-auto hidden gap-1.5 sm:flex">
                        <Sparkles size={15} /> {t('employee.selfService') ?? "Self Service"}
                    </button>
                </div>

                {loading && (
                    <div className="hqb-card p-8 text-center text-slate-500">{t('common.loading')}</div>
                )}

                {!loading && error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">{error}</div>
                )}

                {!loading && !error && (
                    <>
                        <div className="mb-4 flex items-center justify-between rounded-lg border border-indigo-100 bg-indigo-50/60 px-4 py-3">
                            <span className="text-sm font-medium text-indigo-900">{t('employee.recordsTotal') ?? "Total records"}</span>
                            <span className="text-xl font-bold text-indigo-700">{rows.length + idCount}</span>
                        </div>
                        {idCount > 0 && (
                            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                                {t('employee.recordsCount', idCount)}
                            </div>
                        )}
                        {extraContent && extraContent(records, fullData)}

                        <div className="hqb-table-wrap">
                            <div className="overflow-x-auto">
                                <table className="hqb-table">
                                    <thead>
                                        <tr>
                                            {columns.map((column) => <th key={column.key}>{column.label}</th>)}
                                            {rowActions && <th className="text-right">{t('common.actions') ?? "Actions"}</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.length > 0 ? (
                                            rows.map((row, index) => (
                                                <tr key={row.key ?? index}>
                                                    {columns.map((column) => (
                                                        <td key={column.key}>
                                                            {column.render ? column.render(row) : (row[column.key] ?? "-")}
                                                        </td>
                                                    ))}
                                                    {rowActions && (
                                                        <td className="text-right">
                                                            <div className="flex items-center justify-end gap-1">{rowActions(row, fullData)}</div>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={columns.length} className="px-0">
                                                    <EmptyState message={emptyHint ?? t('common.nodata')} />
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </main>
        </div>
    )
}
