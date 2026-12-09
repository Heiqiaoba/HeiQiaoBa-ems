import { ReadOnlyPanel } from "@/components/employee/ReadOnlyPanel"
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
        { key: "status", label: t('common.status') },
    ]

    const rowsFromRecords = (records, t) => records.map((record, index) => ({
        key: String(record._id ?? index),
        basicpay: formatText(record.basicpay, t),
        bonuses: formatText(record.bonuses, t),
        deductions: formatText(record.deductions, t),
        netpay: formatText(record.netpay, t),
        duedate: formatDate(record.duedate),
        status: formatText(record.status, t),
        currency: record.currency,
    }))

    return (
        <ReadOnlyPanel
            title={t('employee.mySalary')}
            subtitle={t('employee.readonly.salary')}
            icon="💰"
            field="salary"
            columns={columns}
            rowsFromRecords={rowsFromRecords}
            emptyHint={t('employee.empty.salary')}
        />
    )
}
