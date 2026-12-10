import * as XLSX from "xlsx"

// 员工工资条导出：单条薪资记录 → 竖式工资条（项目/金额 两列），可打印或存档
// record: { basicpay, bonuses, deductions, netpay, currency, duedate, paymentdate, status }
// employee: { firstname, lastname, employeeid, position, department }

const row = (label, value, isAmount = false) => {
    const r = { __label: label }
    if (isAmount && typeof value === "number") {
        r.__amount = `${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    } else {
        r.__amount = value ?? "-"
    }
    return r
}

export const exportPayslip = (record, employee, labels) => {
    if (!record) return
    const L = labels
    const name = employee ? `${employee.firstname ?? ""} ${employee.lastname ?? ""}`.trim() : ""
    const rows = [
        row(L.title, ""),
        row(L.employee, name || "-"),
        row(L.employeeid, employee?.employeeid || "-"),
        row(L.position, employee?.position || "-"),
        row(L.department, employee?.department?.name ?? employee?.department ?? "-"),
        row(L.divider, ""),
        row(L.basicpay, record.basicpay, true),
        row(L.bonuses, record.bonuses, true),
        row(L.deductions, record.deductions, true),
        row(L.netpay, record.netpay, true),
        row(L.currency, record.currency || "-"),
        row(L.divider, ""),
        row(L.payperiod ?? "Pay Period", record.payperiod || "-"),
        row(L.duedate, record.duedate ? new Date(record.duedate).toISOString().slice(0, 10) : "-"),
        row(L.paymentdate, record.paymentdate ? new Date(record.paymentdate).toISOString().slice(0, 10) : "-"),
        row(L.status, record.status || "-"),
        row(L.generated, new Date().toISOString().slice(0, 10)),
    ]

    const sheet = XLSX.utils.json_to_sheet(rows, { header: ["__label", "__amount"] })
    sheet["!cols"] = [{ wch: 18 }, { wch: 24 }]

    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, sheet, "Payslip")
    const stamp = new Date().toISOString().slice(0, 10)
    XLSX.writeFile(book, `payslip-${(employee?.employeeid || "employee")}-${stamp}.xlsx`)
}
