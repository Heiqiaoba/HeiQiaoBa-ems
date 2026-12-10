import { useMemo, useState } from "react"
import { Trash2, Search, PiggyBank } from "lucide-react"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { apiService } from "../../../redux/apis/APIService.js"
import { HRBalanceEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"
import { PageHeader, StatCard } from "../../../components/common/ui-kit.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { CrudDialog } from "../../../components/common/CrudDialog.jsx"

const fmtMoney = (v) => Number.isFinite(Number(v)) ? Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "-"
const fmtDate = (v) => v ? new Date(v).toLocaleDateString() : "-"

export const BalancePage = () => {
    const { t } = useI18n()
    // Balance 控制器响应字段为 balances（非 data），用 normalize 适配
    const { data, loading, error, refetch } = useFetchList(HRBalanceEndPoints.GETALL, (payload) => payload?.balances ?? [])
    const [query, setQuery] = useState("")

    const fields = [
        { name: "title", label: t('hr.balance.title'), required: true },
        { name: "expensemonth", label: t('hr.balance.month'), type: "month", required: true },
        { name: "availableamount", label: t('hr.balance.available'), type: "number", required: true },
        { name: "totalexpenses", label: t('hr.balance.expenses'), type: "number", required: true },
        { name: "description", label: t('hr.balance.desc'), type: "textarea", required: true },
    ]

    const createBalance = async (v) => {
        await apiService.post(HRBalanceEndPoints.CREATE, { ...v, availableamount: Number(v.availableamount), totalexpenses: Number(v.totalexpenses) }, { withCredentials: true })
        refetch()
    }
    const updateBalance = (row) => async (v) => {
        await apiService.patch(HRBalanceEndPoints.UPDATE, { balanceID: row._id, UpdatedData: { ...v, availableamount: Number(v.availableamount), totalexpenses: Number(v.totalexpenses) } }, { withCredentials: true })
        refetch()
    }
    const deleteBalance = async (id) => {
        if (!window.confirm(t('common.confirm'))) return
        await apiService.delete(HRBalanceEndPoints.DELETE(id), { withCredentials: true })
        refetch()
    }

    const list = Array.isArray(data) ? data : []
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return list.filter((r) => !q || (r?.title ?? "").toLowerCase().includes(q) || (r?.expensemonth ?? "").toLowerCase().includes(q))
    }, [list, query])

    const totalAvailable = list.reduce((sum, r) => sum + (Number(r?.availableamount) || 0), 0)
    const totalExpenses = list.reduce((sum, r) => sum + (Number(r?.totalexpenses) || 0), 0)

    const columns = [
        { key: "title", label: t('hr.balance.title'), render: (row) => <span className="font-medium text-slate-900">{row?.title}</span> },
        { key: "expensemonth", label: t('hr.balance.month') },
        { key: "availableamount", label: t('hr.balance.available'), render: (row) => fmtMoney(row?.availableamount) },
        { key: "totalexpenses", label: t('hr.balance.expenses'), render: (row) => fmtMoney(row?.totalexpenses) },
        { key: "remaining", label: t('hr.balance.remaining'), render: (row) => {
            const rem = (Number(row?.availableamount) || 0) - (Number(row?.totalexpenses) || 0)
            return <span className={rem < 0 ? "font-semibold text-rose-600" : "font-semibold text-emerald-600"}>{fmtMoney(rem)}</span>
        } },
        { key: "submitdate", label: t('hr.balance.submitdate'), render: (row) => fmtDate(row?.submitdate) },
        { key: "description", label: t('hr.balance.desc') },
        {
            key: "actions", label: t('common.actions'), render: (row) => (
                <CanWrite>
                    <div className="flex items-center gap-1">
                        <CrudDialog mode="edit" title={t('hr.balance.title')} triggerLabel={t('common.update')} fields={fields} initial={{ ...row, expensemonth: row?.expensemonth ?? "" }} onSubmit={updateBalance(row)} />
                        <button onClick={() => deleteBalance(row._id)} className="hqb-btn-danger text-xs" title={t('common.delete')}><Trash2 size={14} /></button>
                    </div>
                </CanWrite>
            ),
        },
    ]

    return (
        <div className="hqb-page">
            <PageHeader exportColumns={columns} exportRows={filtered} exportName="balances" title={t('nav.balances')} subtitle={t('hr.balance.desc') ?? undefined} actions={<CanWrite><CrudDialog title={t('nav.balances')} triggerLabel={t('common.add')} fields={fields} onSubmit={createBalance} /></CanWrite>} />
            {loading ? <Loading height="h-64" /> : (
                <>
                    {error && <p className="hqb-form-error">{error}</p>}
                    <div className="hqb-grid-stats mb-6">
                        <StatCard label={t('nav.balances')} value={list.length} icon={PiggyBank} tone="indigo" />
                        <StatCard label={t('hr.balance.available')} value={fmtMoney(totalAvailable)} icon={PiggyBank} tone="emerald" />
                        <StatCard label={t('hr.balance.expenses')} value={fmtMoney(totalExpenses)} icon={PiggyBank} tone="rose" />
                    </div>
                    <div className="mb-4">
                        <div className="relative w-full max-w-xs">
                            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('common.search')} className="hqb-input pl-9" />
                        </div>
                    </div>
                    <GenericTable columns={columns} rows={filtered} />
                </>
            )}
        </div>
    )
}
