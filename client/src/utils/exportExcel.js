// 通用 Excel 导出工具：把列表页的 columns + rows 导出为 .xlsx。
// columns: [{ key, label }]，rows: 原始数据数组。render 函数不参与导出（导出原始数据）。
// 日期、对象、数组会转成可读字符串；文件名带时间戳。

import * as XLSX from "xlsx"

const cellValue = (value) => {
    if (value === null || value === undefined) return ""
    if (value instanceof Date) return value.toISOString().slice(0, 10)
    if (Array.isArray(value)) return value.map(cellValue).join(", ")
    if (typeof value === "object") {
        if (value.firstname || value.lastname) return `${value.firstname ?? ""} ${value.lastname ?? ""}`.trim()
        if (value.name) return value.name
        if (value.title) return value.title
        return JSON.stringify(value)
    }
    return value
}

/**
 * 导出数组到 Excel
 * @param {Array} rows 数据数组
 * @param {Array} columns 列定义 [{ key, label }]
 * @param {string} sheetName 工作表名
 * @param {string} fileName 文件名（不含扩展名）
 */
export const exportToExcel = (rows, columns, sheetName = "Sheet1", fileName = "export") => {
    const safeRows = Array.isArray(rows) ? rows : []
    const headers = columns.map((c) => c.label)
    const body = safeRows.map((row) =>
        columns.map((col) => cellValue(row?.[col.key]))
    )
    const aoa = [headers, ...body]
    const worksheet = XLSX.utils.aoa_to_sheet(aoa)

    // 列宽：按表头与内容估算，限制在 12~40
    worksheet["!cols"] = columns.map((col, i) => {
        let max = String(col.label ?? "").length
        body.forEach((r) => { max = Math.max(max, String(r[i] ?? "").length) })
        return { wch: Math.min(40, Math.max(12, max + 2)) }
    })

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31))

    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")
    XLSX.writeFile(workbook, `${fileName}-${stamp}.xlsx`)
}
