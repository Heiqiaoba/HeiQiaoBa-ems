import { Trash2, ShieldCheck } from "lucide-react"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRHRProfilesEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"
import { PageHeader, StatCard, StatusBadge } from "../../../components/common/ui-kit.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { CrudDialog } from "../../../components/common/CrudDialog.jsx"
import { apiService } from "../../../redux/apis/APIService.js"

export const HRProfilesPage = () => {
    const { t } = useI18n()
    const { data, loading, error, refetch } = useFetchList(HRHRProfilesEndPoints.GETALL)
    const list = Array.isArray(data) ? data : []

    const roleOptions = [
        { value: "HR-Admin", label: "HR-Admin" },
        { value: "HR-Viewer", label: "HR-Viewer" },
    ]
    const fields = [
        { name: "firstname", label: t('hr.firstname'), required: true },
        { name: "lastname", label: t('hr.lastname'), required: true },
        { name: "email", label: t('common.email'), type: "email", required: true },
        { name: "contactnumber", label: t('hr.contactNumber'), required: true },
    ]
    const createFields = [
        ...fields,
        { name: "password", label: t('auth.password'), type: "password", required: true },
        { name: "role", label: t('common.role'), type: "select", options: roleOptions, required: true },
    ]
    const createHR = async (v) => {
        await apiService.post(HRHRProfilesEndPoints.CREATE, v, { withCredentials: true })
        refetch()
    }
    const updateHR = (row) => async (v) => {
        await apiService.patch(HRHRProfilesEndPoints.UPDATE, { HRID: row._id, Updatedata: v }, { withCredentials: true })
        refetch()
    }
    const deleteHR = async (id) => {
        if (!window.confirm(t('common.confirm'))) return
        await apiService.delete(HRHRProfilesEndPoints.DELETE(id), { withCredentials: true })
        refetch()
    }

    const columns = [
        {
            key: "name", label: t('hr.fullName'),
            render: (row) => <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">{(row?.firstname?.[0] ?? "")}{(row?.lastname?.[0] ?? "")}</span><span className="font-medium text-slate-900">{`${row?.firstname ?? ""} ${row?.lastname ?? ""}`.trim() || "-"}</span></div>,
        },
        { key: "email", label: t('common.email') },
        { key: "contactnumber", label: t('common.contact') },
        { key: "role", label: t('common.role'), render: (row) => <StatusBadge status={row?.role} /> },
        {
            key: "actions", label: t('hr.modifyEmployee'), render: (row) => (
                <div className="flex items-center gap-1">
                    <CanWrite>
                        <CrudDialog mode="edit" title={t('nav.hrProfiles')} triggerLabel={t('common.update')} fields={fields} initial={row} onSubmit={updateHR(row)} />
                        <button onClick={() => deleteHR(row._id)} className="hqb-btn-danger text-xs" title={t('common.delete')}><Trash2 size={14} /></button>
                    </CanWrite>
                </div>
            ),
        },
    ]

    return (
        <div className="hqb-page">
            <PageHeader exportColumns={columns} exportRows={list} exportName="hr-profiles" title={t('nav.hrProfiles')} subtitle={t('hr.emailVerifyColon')}
                actions={<CanWrite><CrudDialog title={t('nav.hrProfiles')} triggerLabel={t('common.add')} fields={createFields} onSubmit={createHR} /></CanWrite>} />
            {loading ? <Loading height="h-64" /> : (
                <>
                    {error && <p className="hqb-form-error">{error}</p>}
                    <div className="hqb-grid-stats mb-6">
                        <StatCard label={t('nav.hrProfiles')} value={list.length} icon={ShieldCheck} tone="indigo" />
                    </div>
                    <GenericTable columns={columns} rows={list} />
                </>
            )}
        </div>
    )
}
