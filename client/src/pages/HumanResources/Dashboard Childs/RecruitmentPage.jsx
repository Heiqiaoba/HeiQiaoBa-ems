import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRRecruitmentEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"

export const RecruitmentPage = () => {
    const { t } = useI18n()
    const { data, loading, error } = useFetchList(HRRecruitmentEndPoints.GETALL)

    const columns = [
        { key: "jobtitle", label: t('hr.recruitment.jobtitle') },
        { key: "description", label: t('hr.description') },
        {
            key: "department",
            label: t('common.department'),
            render: (row) => row?.department?.name ?? "-",
        },
        {
            key: "application",
            label: t('hr.recruitment.applications'),
            render: (row) => Array.isArray(row?.application) ? row.application.length : 0,
        },
    ]

    return (
        <div className="hqb-recruitment-page w-full mx-auto my-6 flex flex-col gap-4 h-[94%]">
            <h1 className="hqb-recruitment-heading min-[250px]:text-xl md:text-4xl font-bold">{t('nav.recruitment')}</h1>
            {loading ? <Loading height="h-64" /> : (
                <>
                    {error && <p className="hqb-error-text text-red-600">{error}</p>}
                    <GenericTable columns={columns} rows={data} />
                </>
            )}
        </div>
    )
}
