import { CalendarDays, Trash2 } from "lucide-react"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { Loading } from "../../../components/common/loading.jsx"
import { HRCalendarEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"
import { PageHeader, StatCard } from "../../../components/common/ui-kit.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { CrudDialog } from "../../../components/common/CrudDialog.jsx"
import { apiService } from "../../../redux/apis/APIService.js"

export const CalendarPage = () => {
    const { t } = useI18n()
    const { data, loading, error, refetch } = useFetchList(HRCalendarEndPoints.GETALL)
    const fields = [
        { name: "eventtitle", label: t('hr.eventTitle') ?? "Title", required: true },
        { name: "eventdate", label: t('hr.interview.date') ?? "Date", type: "date", required: true },
        { name: "description", label: t('hr.description'), type: "textarea", required: true },
        { name: "audience", label: t('hr.noticeAudience'), required: true },
    ]
    const createEvent = async (v) => {
        await apiService.post(HRCalendarEndPoints.CREATE, v, { withCredentials: true })
        refetch()
    }
    const updateEvent = (row) => async (v) => {
        await apiService.patch(HRCalendarEndPoints.UPDATE, { eventID: row._id, updatedData: v }, { withCredentials: true })
        refetch()
    }
    const deleteEvent = async (id) => {
        if (!window.confirm(t('common.confirm'))) return
        await apiService.delete(HRCalendarEndPoints.DELETE(id), { withCredentials: true })
        refetch()
    }
    const columns = [
        { key: "eventtitle", label: t('hr.eventTitle') ?? "Title", render: (row) => <span className="font-medium text-slate-900">{row?.eventtitle}</span> },
        { key: "eventdate", label: t('hr.interview.date') ?? "Date", render: (row) => row?.eventdate ? new Date(row.eventdate).toLocaleDateString() : "-" },
        { key: "description", label: t('hr.description') },
        { key: "audience", label: t('hr.noticeAudience') },
        {
            key: "actions", label: t('hr.modifyEmployee'), render: (row) => (
                <div className="flex items-center gap-1">
                    <CanWrite>
                        <CrudDialog mode="edit" title={t('nav.calendar') ?? "Calendar"} triggerLabel={t('common.update')} fields={fields} initial={{ ...row, eventdate: row?.eventdate ? new Date(row.eventdate).toISOString().slice(0, 10) : "" }} onSubmit={updateEvent(row)} />
                        <button onClick={() => deleteEvent(row._id)} className="hqb-btn-danger text-xs" title={t('common.delete')}><Trash2 size={14} /></button>
                    </CanWrite>
                </div>
            ),
        },
    ]
    const list = Array.isArray(data) ? data : []
    return (
        <div className="hqb-page">
            <PageHeader exportColumns={columns} exportRows={list} exportName="calendar" title={t('nav.calendar') ?? "Calendar"} subtitle={t('hr.eventTitle') ?? undefined} actions={<CanWrite><CrudDialog title={t('nav.calendar') ?? "Calendar"} triggerLabel={t('common.add')} fields={fields} onSubmit={createEvent} /></CanWrite>} />
            {loading ? <Loading height="h-64" /> : (
                <>
                    {error && <p className="hqb-form-error">{error}</p>}
                    <div className="hqb-grid-stats mb-6">
                        <StatCard label={t('nav.calendar') ?? "Calendar"} value={list.length} icon={CalendarDays} tone="indigo" />
                    </div>
                    <GenericTable columns={columns} rows={list} />
                </>
            )}
        </div>
    )
}
