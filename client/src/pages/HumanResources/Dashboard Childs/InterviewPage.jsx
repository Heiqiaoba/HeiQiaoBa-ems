import { Trash2 } from "lucide-react"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRInterviewEndPoints, HRApplicantEndPoints, HRHRProfilesEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"
import { PageHeader, StatusBadge } from "../../../components/common/ui-kit.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { CrudDialog } from "../../../components/common/CrudDialog.jsx"
import { apiService } from "../../../redux/apis/APIService.js"

const fullName = (person) => person ? `${person.firstname ?? ""} ${person.lastname ?? ""}`.trim() || "-" : "-"

export const InterviewPage = () => {
    const { t } = useI18n()
    const { data, loading, error, refetch } = useFetchList(HRInterviewEndPoints.GETALL)
    const { data: applicants } = useFetchList(HRApplicantEndPoints.GETALL)
    const { data: hrs } = useFetchList(HRHRProfilesEndPoints.GETALL)

    const applicantOptions = (Array.isArray(applicants) ? applicants : []).map((a) => ({ value: a._id, label: `${a.firstname ?? ""} ${a.lastname ?? ""}`.trim() }))
    const hrOptions = (Array.isArray(hrs) ? hrs : []).map((h) => ({ value: h._id, label: `${h.firstname ?? ""} ${h.lastname ?? ""}`.trim() }))

    const fields = [
        { name: "applicantID", label: t('hr.interview.applicant'), type: "select", options: applicantOptions, required: true },
        { name: "interviewerID", label: t('hr.interview.interviewer'), type: "select", options: hrOptions, required: true },
        { name: "feedback", label: t('hr.interview.feedback'), type: "textarea" },
        { name: "interviewdate", label: t('hr.interview.date'), type: "date" },
        {
            name: "status", label: t('common.status'), type: "select",
            options: ["Pending", "Completed", "Canceled"].map((v) => ({ value: v, label: v })),
        },
    ]

    const createInterview = async (v) => {
        await apiService.post(HRInterviewEndPoints.CREATE, { applicantID: v.applicantID, interviewerID: v.interviewerID }, { withCredentials: true })
        if (v.feedback || v.interviewdate || v.status) {
            const created = await apiService.get(HRInterviewEndPoints.GETALL, { withCredentials: true })
            const list = created?.data?.data ?? []
            const match = list.find((i) => i.applicant?._id === v.applicantID || i.applicant === v.applicantID)
            if (match) {
                await apiService.patch(HRInterviewEndPoints.UPDATE, {
                    interviewID: match._id,
                    UpdatedData: { feedback: v.feedback, interviewdate: v.interviewdate, status: v.status },
                }, { withCredentials: true })
            }
        }
        refetch()
    }
    const updateInterview = (row) => async (v) => {
        await apiService.patch(HRInterviewEndPoints.UPDATE, {
            interviewID: row._id,
            UpdatedData: { feedback: v.feedback, interviewdate: v.interviewdate, status: v.status },
        }, { withCredentials: true })
        refetch()
    }
    const deleteInterview = async (id) => {
        if (!window.confirm(t('common.confirm'))) return
        await apiService.delete(HRInterviewEndPoints.DELETE(id), { withCredentials: true })
        refetch()
    }

    const columns = [
        { key: "applicant", label: t('hr.interview.applicant'), render: (row) => fullName(row?.applicant) },
        { key: "feedback", label: t('hr.interview.feedback'), render: (row) => row?.feedback || "-" },
        { key: "interviewer", label: t('hr.interview.interviewer'), render: (row) => fullName(row?.interviewer) },
        { key: "interviewdate", label: t('hr.interview.date'), render: (row) => row?.interviewdate ? new Date(row.interviewdate).toLocaleDateString() : "-" },
        { key: "status", label: t('common.status'), render: (row) => <StatusBadge status={row?.status} /> },
        {
            key: "actions", label: t('hr.modifyEmployee'), render: (row) => (
                <div className="flex items-center gap-1">
                    <CanWrite>
                        <CrudDialog mode="edit" title={t('nav.interviews')} triggerLabel={t('common.update')} fields={fields} initial={{ applicantID: row?.applicant?._id, interviewerID: row?.interviewer?._id, feedback: row?.feedback, interviewdate: row?.interviewdate ? new Date(row.interviewdate).toISOString().slice(0, 10) : "", status: row?.status }} onSubmit={updateInterview(row)} />
                        <button onClick={() => deleteInterview(row._id)} className="hqb-btn-danger text-xs" title={t('common.delete')}><Trash2 size={14} /></button>
                    </CanWrite>
                </div>
            ),
        },
    ]

    return (
        <div className="hqb-page">
            <PageHeader exportColumns={columns} exportRows={data} exportName="interviews" title={t('nav.interviews')} actions={<CanWrite><CrudDialog title={t('nav.interviews')} triggerLabel={t('hr.interview.date')} fields={fields} onSubmit={createInterview} /></CanWrite>} />
            {loading ? <Loading height="h-64" /> : <>{error && <p className="hqb-form-error">{error}</p>}<GenericTable columns={columns} rows={data} /></>}
        </div>
    )
}
