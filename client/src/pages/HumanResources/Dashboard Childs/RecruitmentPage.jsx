import { Trash2, Users, BriefcaseBusiness, UserPlus } from "lucide-react"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRRecruitmentEndPoints, HRApplicantEndPoints, HRDepartmentPageEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"
import { PageHeader, StatCard, StatusBadge } from "../../../components/common/ui-kit.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { CrudDialog } from "../../../components/common/CrudDialog.jsx"
import { apiService } from "../../../redux/apis/APIService.js"

export const RecruitmentPage = () => {
    const { t } = useI18n()
    const { data, loading, error, refetch } = useFetchList(HRRecruitmentEndPoints.GETALL)
    const { data: applicants, refetch: refetchApplicants } = useFetchList(HRApplicantEndPoints.GETALL)
    const { data: departments } = useFetchList(HRDepartmentPageEndPoints.GETALL)

    const deptOptions = (Array.isArray(departments) ? departments : []).map((d) => ({ value: d._id, label: d.name }))
    const jobOptions = (Array.isArray(data) ? data : []).map((r) => ({ value: r.jobtitle, label: r.jobtitle }))
    const applicantList = Array.isArray(applicants) ? applicants : []
    const recruitList = Array.isArray(data) ? data : []

    const recruitFields = [
        { name: "jobtitle", label: t('hr.recruitment.jobtitle'), required: true },
        { name: "description", label: t('hr.description'), type: "textarea", required: true },
        { name: "departmentID", label: t('common.department'), type: "select", options: deptOptions, required: true },
    ]
    const applicantFields = [
        { name: "firstname", label: t('hr.firstname'), required: true },
        { name: "lastname", label: t('hr.lastname'), required: true },
        { name: "email", label: t('common.email'), type: "email", required: true },
        { name: "contactnumber", label: t('hr.contactNumber'), required: true },
        { name: "appliedrole", label: t('hr.recruitment.jobtitle'), type: "select", options: jobOptions, required: true },
        {
            name: "recruitmentstatus", label: t('common.status'), type: "select",
            options: ["Not Specified", "Pending", "Conduct-Interview", "Interview Completed", "Rejected"].map((v) => ({ value: v, label: v })),
        },
    ]

    const createRecruit = async (v) => {
        await apiService.post(HRRecruitmentEndPoints.CREATE, { jobtitle: v.jobtitle, description: v.description }, { withCredentials: true })
        refetch()
    }
    const updateRecruit = (row) => async (v) => {
        await apiService.patch(HRRecruitmentEndPoints.UPDATE, {
            recruitmentID: row._id, jobtitle: v.jobtitle, description: v.description,
            departmentID: v.departmentID || row?.department?._id,
        }, { withCredentials: true })
        refetch()
    }
    const deleteRecruit = async (id) => {
        if (!window.confirm(t('common.confirm'))) return
        await apiService.delete(HRRecruitmentEndPoints.DELETE(id), { withCredentials: true })
        refetch()
    }
    const createApplicant = async (v) => {
        await apiService.post(HRApplicantEndPoints.CREATE, v, { withCredentials: true })
        refetchApplicants(); refetch()
    }
    const updateApplicant = (row) => async (v) => {
        await apiService.patch(HRApplicantEndPoints.UPDATE, { applicantID: row._id, UpdatedData: v }, { withCredentials: true })
        refetchApplicants()
    }
    const deleteApplicant = async (id) => {
        if (!window.confirm(t('common.confirm'))) return
        await apiService.delete(HRApplicantEndPoints.DELETE(id), { withCredentials: true })
        refetchApplicants(); refetch()
    }

    const columns = [
        { key: "jobtitle", label: t('hr.recruitment.jobtitle'), render: (row) => <span className="font-medium text-slate-900">{row.jobtitle}</span> },
        { key: "description", label: t('hr.description') },
        { key: "department", label: t('common.department'), render: (row) => row?.department?.name ?? "-" },
        { key: "application", label: t('hr.recruitment.applications'), render: (row) => Array.isArray(row?.application) ? row.application.length : 0 },
        {
            key: "actions", label: t('hr.modifyEmployee'), render: (row) => (
                <div className="flex items-center gap-1">
                    <CanWrite>
                        <CrudDialog mode="edit" title={t('nav.recruitment')} triggerLabel={t('common.update')} fields={recruitFields} initial={{ ...row, departmentID: row?.department?._id }} onSubmit={updateRecruit(row)} />
                        <button onClick={() => deleteRecruit(row._id)} className="hqb-btn-danger text-xs" title={t('common.delete')}><Trash2 size={14} /></button>
                    </CanWrite>
                </div>
            ),
        },
    ]

    const applicantColumns = [
        {
            key: "name", label: t('hr.fullName'),
            render: (row) => <span className="font-medium text-slate-900">{`${row.firstname ?? ""} ${row.lastname ?? ""}`.trim()}</span>,
        },
        { key: "email", label: t('common.email') },
        { key: "contactnumber", label: t('hr.contactNumber') },
        { key: "appliedrole", label: t('hr.recruitment.jobtitle') },
        { key: "recruitmentstatus", label: t('common.status'), render: (row) => <StatusBadge status={row.recruitmentstatus} /> },
        {
            key: "actions", label: t('hr.modifyEmployee'), render: (row) => (
                <div className="flex items-center gap-1">
                    <CanWrite>
                        <CrudDialog mode="edit" title={t('nav.recruitment')} triggerLabel={t('common.update')} fields={applicantFields} initial={row} onSubmit={updateApplicant(row)} />
                        <button onClick={() => deleteApplicant(row._id)} className="hqb-btn-danger text-xs" title={t('common.delete')}><Trash2 size={14} /></button>
                    </CanWrite>
                </div>
            ),
        },
    ]

    return (
        <div className="hqb-page">
            <PageHeader
                title={t('nav.recruitment')}
                subtitle={t('hr.recruitment.applications')}
                actions={
                    <CanWrite>
                        <CrudDialog title={t('nav.recruitment')} triggerLabel={t('hr.recruitment.jobtitle')} fields={recruitFields} onSubmit={createRecruit} />
                        <CrudDialog title={t('hr.recruitment.applications')} triggerLabel={t('nav.employees')} triggerIcon={<UserPlus size={14} />} fields={applicantFields} onSubmit={createApplicant} />
                    </CanWrite>
                }
            />
            {loading ? <Loading height="h-64" /> : (
                <>
                    {error && <p className="hqb-form-error">{error}</p>}
                    <div className="hqb-grid-stats mb-6">
                        <StatCard label={t('nav.recruitment')} value={recruitList.length} icon={BriefcaseBusiness} tone="indigo" />
                        <StatCard label={t('hr.recruitment.applications')} value={applicantList.length} icon={Users} tone="sky" />
                    </div>
                    <GenericTable columns={columns} rows={recruitList} />
                    <h2 className="mb-3 mt-8 text-sm font-semibold text-slate-500">{t('hr.recruitment.applications')}</h2>
                    <GenericTable columns={applicantColumns} rows={applicantList} />
                </>
            )}
        </div>
    )
}
