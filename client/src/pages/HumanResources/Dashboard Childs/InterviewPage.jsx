import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRInterviewEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"

const fullName = (person) => person
    ? `${person.firstname ?? ""} ${person.lastname ?? ""}`.trim() || "-"
    : "-"

export const InterviewPage = () => {
    const { t } = useI18n()
    const { data, loading, error } = useFetchList(HRInterviewEndPoints.GETALL)

    const columns = [
        {
            key: "applicant",
            label: t('hr.interview.applicant'),
            render: (row) => fullName(row?.applicant),
        },
        { key: "feedback", label: t('hr.interview.feedback') },
        {
            key: "interviewer",
            label: t('hr.interview.interviewer'),
            render: (row) => fullName(row?.interviewer),
        },
        {
            key: "interviewdate",
            label: t('hr.interview.date'),
            render: (row) => row?.interviewdate ? new Date(row.interviewdate).toLocaleDateString() : "-",
        },
        { key: "status", label: t('common.status') },
    ]

    return (
        <div className="hqb-interview-page w-full mx-auto my-6 flex flex-col gap-4 h-[94%]">
            <h1 className="hqb-interview-heading min-[250px]:text-xl md:text-4xl font-bold">{t('nav.interviews')}</h1>
            {loading ? <Loading height="h-64" /> : (
                <>
                    {error && <p className="hqb-error-text text-red-600">{error}</p>}
                    <GenericTable columns={columns} rows={data} />
                </>
            )}
        </div>
    )
}
