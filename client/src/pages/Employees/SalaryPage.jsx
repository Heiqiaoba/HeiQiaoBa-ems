import { Download } from "lucide-react"
import { ReadOnlyPanel } from "@/components/employee/ReadOnlyPanel"
import { exportPayslip } from "@/utils/exportPayslip"
import { formatDate, formatText } from "@/components/employee/readOnlyData"
import { useI18n } from "../../i18n/index.jsx"

export const SalaryPage = () => {
    const { t } = useI18n()
    const columns = [
        { key: "basicpay", label: t('hr.salary.basicpay') },
        { key: "bonuses", label: t('hr.salary.bonuses') },
        { key: "deductions", label: t('hr.salary.deductions') },
        { key: "netpay", label: t('employee.col.netpay') },
        { key: "duedate", label: t('employee.col.duedate') },
        { key: "payperiod", label: t('hr.salary.payperiod') },
        { key: "status", label: t('common.status') },
    ]

    const rowsFromRecords = (records, t) => records.map((record, index) => ({
        key: String(record._id ?? index),
        __index: index,
        basicpay: formatText(record.basicpay, t),
        bonuses: formatText(record.bonuses, t),
        deductions: formatText(record.deductions, t),
        netpay: formatText(record.netpay, t),
        duedate: formatDate(record.duedate),
        payperiod: formatText(record.payperiod ?? "-", t),
        status: formatText(record.status, t),
        currency: record.currency,
    }))

    const labels = {
        title: t('employee.payslip.title'),
        employee: t('hr.fullName'),
        employeeid: t('hr.employees.employeeid'),
        position: t('hr.employees.position'),
        department: t('common.department'),
        divider: "──────────",
        basicpay: t('hr.salary.basicpay'),
        bonuses: t('hr.salary.bonuses'),
        deductions: t('hr.salary.deductions'),
        netpay: t('employee.col.netpay'),
        currency: t('hr.salary.currency'),
        duedate: t('employee.col.duedate'),
        payperiod: t('hr.salary.payperiod'),
        paymentdate: t('hr.salary.paymentdate'),
        status: t('common.status'),
        generated: t('employee.payslip.generated'),
    }

    const payslipActions = (row, fullData) => {
        const record = (fullData?.salary ?? [])[ (row.__index ?? -1) ]
        return (
            <button
                type="button"
                onClick={() => exportPayslip(record, fullData, labels)}
                className="hqb-btn-secondary text-xs"
                title={t('employee.payslip.export')}
            >
                <Download size={13} /> {t('employee.payslip.export')}
            </button>
        )
    }

    return (
        <ReadOnlyPanel
            title={t('employee.mySalary')}
            subtitle={t('employee.readonly.salary')}
            icon="💰"
            field="salary"
            columns={columns}
            rowsFromRecords={rowsFromRecords}
            emptyHint={t('employee.empty.salary')}
            rowActions={payslipActions}
        />
    )
}
