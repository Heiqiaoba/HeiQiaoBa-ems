import { Trash2 } from "lucide-react"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRNoticeEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"
import { PageHeader } from "../../../components/common/ui-kit.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { CrudDialog } from "../../../components/common/CrudDialog.jsx"
import { apiService } from "../../../redux/apis/APIService.js"
import { useHRId } from "../../../components/common/Dashboard/useHRId.js"
import { useFetchList as useDepartments } from "../../../components/common/Dashboard/useFetchList.js"
import { HRDepartmentPageEndPoints } from "../../../redux/apis/APIsEndpoints.js"

const normalizeNotices = (raw) => {
    if (Array.isArray(raw)) return raw
    if (raw && typeof raw === "object") return [...(raw.department_notices ?? []), ...(raw.employee_notices ?? [])]
    return []
}

export const NoticePage = () => {
    const { t } = useI18n()
    const hrId = useHRId()
    const { data, loading, error, refetch } = useFetchList(HRNoticeEndPoints.GETALL, normalizeNotices)
    const { data: departments } = useDepartments(HRDepartmentPageEndPoints.GETALL)

    const deptOptions = (Array.isArray(departments) ? departments : []).map((d) => ({ value: d._id, label: d.name }))
    const audienceOptions = [
        { value: "Department-Specific", label: t('hr.noticeAudience') ?? "Department" },
        { value: "Employee-Specific", label: t('nav.employees') },
    ]

    const createNotice = async (v) => {
        const payload = { title: v.title, content: v.content, audience: v.audience, HRID: hrId }
        if (v.audience === "Department-Specific") payload.departmentID = v.departmentID
        else payload.employeeID = v.employeeID
        await apiService.post(HRNoticeEndPoints.CREATE, payload, { withCredentials: true })
        refetch()
    }

    const updateNotice = (row) => async (v) => {
        await apiService.patch(HRNoticeEndPoints.UPDATE, {
            noticeID: row._id,
            UpdatedData: { title: v.title, content: v.content, audience: v.audience },
        }, { withCredentials: true })
        refetch()
    }

    const deleteNotice = async (id) => {
        if (!window.confirm(t('hr.deleteDepartmentConfirm') ?? t('common.confirm'))) return
        await apiService.delete(HRNoticeEndPoints.DELETE(id), { withCredentials: true })
        refetch()
    }

    const fields = [
        { name: "title", label: t('hr.noticeTitle'), required: true },
        { name: "content", label: t('hr.noticeContent'), type: "textarea", required: true },
        { name: "audience", label: t('hr.noticeAudience'), type: "select", options: audienceOptions, required: true },
        { name: "departmentID", label: t('common.department'), type: "select", options: deptOptions },
        { name: "employeeID", label: t('nav.employees'), placeholder: "Employee ID (for Employee-Specific)" },
    ]

    const columns = [
        { key: "title", label: t('hr.noticeTitle') },
        { key: "content", label: t('hr.noticeContent') },
        { key: "audience", label: t('hr.noticeAudience') },
        { key: "createdby", label: t('hr.createdBy'), render: (row) => row?.createdby ? `${row.createdby.firstname ?? ""} ${row.createdby.lastname ?? ""}`.trim() || "-" : "-" },
        { key: "createdAt", label: t('hr.createdAt'), render: (row) => row?.createdAt ? new Date(row.createdAt).toLocaleString() : "-" },
        { key: "readby", label: t('hr.noticeReadby'), render: (row) => `${Array.isArray(row?.readby) ? row.readby.length : 0} / ${t('hr.noticeReadCount')}` },
        {
            key: "actions", label: t('hr.modifyEmployee'), render: (row) => (
                <div className="flex items-center gap-1">
                    <CanWrite>
                        <CrudDialog mode="edit" title={t('hr.issueNotices')} triggerLabel={t('common.update')} fields={fields} initial={row} onSubmit={updateNotice(row)} />
                        <button onClick={() => deleteNotice(row._id)} className="hqb-btn-danger text-xs" title={t('common.delete')}><Trash2 size={14} /></button>
                    </CanWrite>
                </div>
            ),
        },
    ]

    return (
        <div className="hqb-page">
            <PageHeader exportColumns={columns} exportRows={data} exportName="notices" title={t('nav.notices')} actions={<CanWrite><CrudDialog title={t('hr.issueNotices')} triggerLabel={t('hr.issueNotices')} fields={fields} onSubmit={createNotice} /></CanWrite>} />
            {loading ? <Loading height="h-64" /> : <>{error && <p className="hqb-form-error">{error}</p>}<GenericTable columns={columns} rows={data} /></>}
        </div>
    )
}
