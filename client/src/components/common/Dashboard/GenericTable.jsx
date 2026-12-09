import { useI18n } from "../../../i18n/index.jsx"
import { EmptyState } from "../ui-kit.jsx"

/**
 * 通用列表表格：columns 为 [{ key, label, render? }]，rows 为数据数组。
 * render(row, index) 可自定义单元格内容；空数据显示统一空状态。
 */
export const GenericTable = ({ columns, rows }) => {
    const { t } = useI18n()
    const safeRows = Array.isArray(rows) ? rows : []

    return (
        <div className="hqb-table-wrap">
            <div className="overflow-x-auto">
                <table className="hqb-table">
                    <thead>
                        <tr>
                            {columns.map((column) => (
                                <th key={column.key}>{column.label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {safeRows.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length} className="px-0">
                                    <EmptyState message={t('common.nodata')} />
                                </td>
                            </tr>
                        ) : (
                            safeRows.map((row, index) => (
                                <tr key={row?._id ?? index}>
                                    {columns.map((column) => (
                                        <td key={column.key}>
                                            {column.render ? column.render(row, index) : (row?.[column.key] ?? "-")}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
