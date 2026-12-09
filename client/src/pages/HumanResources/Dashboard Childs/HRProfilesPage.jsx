import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRHRProfilesEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"

export const HRProfilesPage = () => {
    const { t } = useI18n()
    const { data, loading, error } = useFetchList(HRHRProfilesEndPoints.GETALL)

    const columns = [
        {
            key: "name",
            label: t('hr.fullName'),
            render: (row) => `${row?.firstname ?? ""} ${row?.lastname ?? ""}`.trim() || "-",
        },
        { key: "email", label: t('common.email') },
        { key: "contactnumber", label: t('common.contact') },
        { key: "role", label: t('common.role') },
    ]

    return (
        <div className="hqb-hr-profiles-page w-full mx-auto my-6 flex flex-col gap-4 h-[94%]">
            <h1 className="hqb-hr-profiles-heading min-[250px]:text-xl md:text-4xl font-bold">{t('nav.hrProfiles')}</h1>
            {loading ? <Loading height="h-64" /> : (
                <>
                    {error && <p className="hqb-error-text text-red-600">{error}</p>}
                    <GenericTable columns={columns} rows={data} />
                </>
            )}
        </div>
    )
}
