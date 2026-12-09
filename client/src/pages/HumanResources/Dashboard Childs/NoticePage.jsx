import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRNoticeEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"

// /notice/all 返回 { department_notices: [], employee_notices: [] }，合并为统一列表
const normalizeNotices = (raw) => {
    if (Array.isArray(raw)) return raw
    if (raw && typeof raw === "object") {
        return [...(raw.department_notices ?? []), ...(raw.employee_notices ?? [])]
    }
    return []
}

export const NoticePage = () => {
    const { t } = useI18n()
    const { data, loading, error } = useFetchList(HRNoticeEndPoints.GETALL, normalizeNotices)

    const columns = [
        { key: "title", label: t('hr.noticeTitle') },
        { key: "content", label: t('hr.noticeContent') },
        { key: "audience", label: t('hr.noticeAudience') },
        {
            key: "createdby",
            label: t('hr.createdBy'),
            render: (row) => row?.createdby
                ? `${row.createdby.firstname ?? ""} ${row.createdby.lastname ?? ""}`.trim() || "-"
                : "-",
        },
        {
            key: "createdAt",
            label: t('hr.createdAt'),
            render: (row) => row?.createdAt ? new Date(row.createdAt).toLocaleString() : "-",
        },
    ]

    return (
        <div className="hqb-notice-page w-full mx-auto my-6 flex flex-col gap-4 h-[94%]">
            <h1 className="hqb-notice-heading min-[250px]:text-xl md:text-4xl font-bold">{t('nav.notices')}</h1>
            {loading ? <Loading height="h-64" /> : (
                <>
                    {error && <p className="hqb-error-text text-red-600">{error}</p>}
                    <GenericTable columns={columns} rows={data} />
                </>
            )}
        </div>
    )
}
