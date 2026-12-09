import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { useI18n } from "../../../i18n/index.jsx"

/**
 * 通用列表表格：columns 为 [{ key, label, render? }]，rows 为数据数组。
 * render(row, index) 可自定义单元格内容；空数据显示“暂无数据”。
 * label 为已翻译文案（由调用方用 t() 生成）。
 */
export const GenericTable = ({ columns, rows }) => {
    const { t } = useI18n()
    const safeRows = Array.isArray(rows) ? rows : []

    return (
        <div className="hqb-generic-table w-full overflow-auto border-2 border-blue-700 rounded-lg">
            <Table>
                <TableHeader>
                    <TableRow>
                        {columns.map((column) => (
                            <TableHead key={column.key} className="whitespace-nowrap text-blue-800 font-bold">
                                {column.label}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {safeRows.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="h-24 text-center text-neutral-500">
                                {t('common.nodata')}
                            </TableCell>
                        </TableRow>
                    ) : (
                        safeRows.map((row, index) => (
                            <TableRow key={row?._id ?? index}>
                                {columns.map((column) => (
                                    <TableCell key={column.key} className="align-top">
                                        {column.render ? column.render(row, index) : (row?.[column.key] ?? "-")}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
