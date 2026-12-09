import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { apiService } from "@/redux/apis/APIService"
import { APIsEndPoints } from "@/redux/apis/APIsEndpoints"
import { splitRecords } from "./readOnlyData"
import { useI18n } from "@/i18n/index.jsx"

/**
 * 员工端只读页面通用容器：
 * - 负责调用 PROFILE 接口（withCredentials）
 * - 401 跳转 /auth/employee/login
 * - 对未 populate 的 ID 数组显示「共 N 条记录 + 友好提示」
 * - 对 populate 后的对象数组以表格展示
 */
export const ReadOnlyPanel = ({
    title,
    subtitle,
    icon,
    field,
    columns,
    rowsFromRecords,
    emptyHint,
}) => {
    const { t } = useI18n()
    const navigate = useNavigate()
    const [records, setRecords] = useState([])
    const [idCount, setIdCount] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        let cancelled = false

        const loadProfile = async () => {
            setLoading(true)
            setError("")
            try {
                const response = await apiService.get(APIsEndPoints.PROFILE, {
                    withCredentials: true,
                })
                if (cancelled) return

                const data = response?.data?.data ?? {}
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
        return () => {
            cancelled = true
        }
    }, [field, navigate, t])

    const rows = rowsFromRecords ? rowsFromRecords(records, t) : records

    return (
        <div className="hqb-employee-readonly-page min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
            <div className="hqb-employee-readonly-container mx-auto max-w-5xl space-y-6">
                <header className="hqb-employee-readonly-header flex items-center gap-3">
                    <span className="hqb-employee-readonly-icon text-3xl" aria-hidden="true">
                        {icon}
                    </span>
                    <div>
                        <h1 className="hqb-employee-readonly-title text-2xl font-bold text-gray-800">
                            {title}
                        </h1>
                        <p className="hqb-employee-readonly-subtitle text-sm text-gray-500">
                            {subtitle}
                        </p>
                    </div>
                </header>

                {loading && (
                    <div className="hqb-employee-readonly-loading rounded-lg border border-gray-200 bg-white p-6 text-center text-gray-500">
                        {t('common.loading')}
                    </div>
                )}

                {!loading && error && (
                    <div className="hqb-employee-readonly-error rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-600">
                        {error}
                    </div>
                )}

                {!loading && !error && (
                    <>
                        {idCount > 0 && (
                            <div className="hqb-employee-readonly-idnotice rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
                                {t('employee.recordsCount', idCount)}
                            </div>
                        )}

                        <div className="hqb-employee-readonly-card overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                            {rows.length > 0 ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            {columns.map((column) => (
                                                <TableHead key={column.key}>
                                                    {column.label}
                                                </TableHead>
                                            ))}
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {rows.map((row, index) => (
                                            <TableRow key={row.key ?? index}>
                                                {columns.map((column) => (
                                                    <TableCell key={column.key}>
                                                        {column.render
                                                            ? column.render(row)
                                                            : (row[column.key] ?? "-")}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : (
                                <div className="hqb-employee-readonly-empty p-6 text-center text-gray-500">
                                    {emptyHint ?? t('common.nodata')}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
