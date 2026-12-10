import { useMemo, useState } from "react"
import { Trash2, Search, Wallet, CheckCircle2 } from "lucide-react"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRSalaryEndPoints, HREmployeesPageEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"
import { PageHeader, StatCard, StatusBadge } from "../../../components/common/ui-kit.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { CrudDialog } from "../../../components/common/CrudDialog.jsx"
import { apiService } from "../../../redux/apis/APIService.js"

const formatDate = (v) => v ? new Date(v).toLocaleDateString() : "-"
const formatMoney = (row, key) => `${row?.currency ?? ""} ${row?.[key] ?? 0}`.trim()

export const SalaryPage = () => {
    const { t } = useI18n()
    const { data, loading, error, refetch } = useFetchList(HRSalaryEndPoints.GETALL)
    const { data: employees } = useFetchList(HREmployeesPageEndPoints.GETALL)
    const [query, setQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")

    const empOptions = (Array.isArray(employees) ? employees : []).map((e) => ({ value: e._id, label: `${e.firstname ?? ""} ${e.lastname ?? ""}`.trim() }))
    const statusOptions = ["Pending", "Paid", "Delayed"].map((v) => ({ value: v, label: v }))
    const fields = [
        { name: "employeeID", label: t('hr.employeeName'), type: "select", options: empOptions, required: true },
        { name: "basicpay", label: t('hr.salary.basicpay'), type: "number", required: true },
        { name: "bonusePT", label: `${t('hr.salary.bonuses')} (%)`, type: "number", required: true },
        { name: "deductionPT", label: `${t('hr.salary.deductions')} (%)`, type: "number", required: true },
        { name: "duedate", label: t('hr.salary.duedate'), type: "date", required: true },
        { name: "payperiod", label: `${t('hr.salary.payperiod') ?? "Pay period (YYYY-MM)"} `, type: "text", pattern: "^\\d{4}-(0[1-9]|1[0-2])$", placeholder: "2026-12" },
        { name: "currency", label: t('settings.currency') ?? "Currency", required: true },
        { name: "status", label: t('common.status'), type: "select", options: statusOptions },
    ]

    const createSalary = async (v) => {
        await apiService.post(HRSalaryEndPoints.CREATE, v, { withCredentials: true })
        refetch()
    }
    const updateSalary = (row) => async (v) => {
        await apiService.patch(HRSalaryEndPoints.UPDATE, {
            salaryID: row._id, basicpay: v.basicpay, bonusePT: v.bonusePT, deductionPT: v.deductionPT,
            duedate: v.duedate, currency: v.currency, status: v.status, payperiod: v.payperiod,
        }, { withCredentials: true })
        refetch()
    }
    const deleteSalary = async (id) => {
        if (!window.confirm(t('common.confirm'))) return
        await apiService.delete(HRSalaryEndPoints.DELETE(id), { withCredentials: true })
        refetch()
    }

    const list = Array.isArray(data) ? data : []
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return list.filter((r) => {
            const name = `${r?.employee?.firstname ?? ""} ${r?.employee?.lastname ?? ""}`.toLowerCase()
            return (!q || name.includes(q)) && (statusFilter === "all" || r?.status === statusFilter)
        })
    }, [list, query, statusFilter])

    const columns = [
        { key: "employee", label: t('hr.employeeName'), render: (row) => <span className="font-medium text-slate-900">{row?.employee ? `${row.employee.firstname ?? ""} ${row.employee.lastname ?? ""}`.trim() || "-" : "-"}</span> },
        { key: "basicpay", label: t('hr.salary.basicpay'), render: (row) => formatMoney(row, "basicpay") },
        { key: "bonuses", label: t('hr.salary.bonuses'), render: (row) => formatMoney(row, "bonuses") },
        { key: "deductions", label: t('hr.salary.deductions'), render: (row) => formatMoney(row, "deductions") },
        { key: "netpay", label: t('employee.col.netpay'), render: (row) => formatMoney(row, "netpay") },
        { key: "status", label: t('common.status'), render: (row) => <StatusBadge status={row?.status} /> },
        { key: "duedate", label: t('hr.salary.duedate'), render: (row) => formatDate(row?.duedate) },
        { key: "payperiod", label: t('hr.salary.payperiod') ?? "Pay period", render: (row) => row?.payperiod ?? "-" },
        {
            key: "actions", label: t('hr.modifyEmployee'), render: (row) => (
                <div className="flex items-center gap-1">
                    <CanWrite>
                        <CrudDialog mode="edit" title={t('nav.salaries')} triggerLabel={t('common.update')} fields={fields} initial={{ employeeID: row?.employee?._id, basicpay: row?.basicpay, bonusePT: row?.basicpay ? Math.round((row.bonuses / row.basicpay) * 100) : 0, deductionPT: row?.basicpay ? Math.round((row.deductions / row.basicpay) * 100) : 0, duedate: row?.duedate ? new Date(row.duedate).toISOString().slice(0, 10) : "", payperiod: row?.payperiod ?? "", currency: row?.currency, status: row?.status }} onSubmit={updateSalary(row)} />
                        <button onClick={() => deleteSalary(row._id)} className="hqb-btn-danger text-xs" title={t('common.delete')}><Trash2 size={14} /></button>
                    </CanWrite>
                </div>
            ),
        },
    ]

    return (
        <div className="hqb-page">
            <PageHeader exportColumns={columns} exportRows={filtered} exportName="salaries" title={t('nav.salaries')} actions={<CanWrite><CrudDialog title={t('nav.salaries')} triggerLabel={t('common.add')} fields={fields} onSubmit={createSalary} /></CanWrite>} />
            {loading ? <Loading height="h-64" /> : (
                <>
                    {error && <p className="hqb-form-error">{error}</p>}
                    <div className="hqb-grid-stats mb-6">
                        <StatCard label={t('nav.salaries')} value={list.length} icon={Wallet} tone="indigo" />
                        <StatCard label={t('hr.salary.status')} value={list.filter((r) => r.status === "Paid").length} icon={CheckCircle2} tone="emerald" />
                    </div>
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <div className="relative w-full max-w-xs">
                            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('common.search')} className="hqb-input pl-9" />
                        </div>
                        {["all", "Pending", "Paid", "Delayed"].map((s) => (
                            <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${statusFilter === s ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{s === "all" ? t('common.all') : s}</button>
                        ))}
                    </div>
                    <GenericTable columns={columns} rows={filtered} />
                </>
            )}
        </div>
    )
}
