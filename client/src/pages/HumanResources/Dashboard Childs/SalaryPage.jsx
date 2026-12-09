import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRSalaryEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"

const formatDate = (value) => value ? new Date(value).toLocaleDateString() : "-"
const formatMoney = (row, key) => `${row?.currency ?? ""} ${row?.[key] ?? 0}`.trim()

export const SalaryPage = () => {
    const { t } = useI18n()
    const { data, loading, error } = useFetchList(HRSalaryEndPoints.GETALL)

    const columns = [
        {
            key: "employee",
            label: t('hr.employeeName'),
            render: (row) => row?.employee
                ? `${row.employee.firstname ?? ""} ${row.employee.lastname ?? ""}`.trim() || "-"
                : "-",
        },
        { key: "basicpay", label: t('hr.salary.basicpay'), render: (row) => formatMoney(row, "basicpay") },
        { key: "bonuses", label: t('hr.salary.bonuses'), render: (row) => formatMoney(row, "bonuses") },
        { key: "deductions", label: t('hr.salary.deductions'), render: (row) => formatMoney(row, "deductions") },
        { key: "netpay", label: t('hr.salary.netpay'), render: (row) => formatMoney(row, "netpay") },
        { key: "status", label: t('hr.salary.status') },
        { key: "duedate", label: t('hr.salary.duedate'), render: (row) => formatDate(row?.duedate) },
    ]

    return (
        <div className="hqb-salary-page w-full mx-auto my-6 flex flex-col gap-4 h-[94%]">
            <h1 className="hqb-salary-heading min-[250px]:text-xl md:text-4xl font-bold">{t('nav.salaries')}</h1>
            {loading ? <Loading height="h-64" /> : (
                <>
                    {error && <p className="hqb-error-text text-red-600">{error}</p>}
                    <GenericTable columns={columns} rows={data} />
                </>
            )}
        </div>
    )
}
