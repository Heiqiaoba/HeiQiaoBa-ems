import { useState } from "react"
import { useSelector } from "react-redux"
import { isHRViewer } from "../../../utils/role"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { useHRId } from "../../../components/common/Dashboard/useHRId.js"
import { Loading } from "../../../components/common/loading.jsx"
import { apiService } from "../../../redux/apis/APIService.js"
import { HRRequestEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"

const StatusBadge = ({ status, label }) => (
    <span className={`hqb-status-badge px-2 py-1 rounded-full text-xs font-bold ${status === "Approved" ? "bg-green-100 text-green-800" : status === "Denied" ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800"}`}>
        {status ? (label ?? status) : "-"}
    </span>
)

export const RequestPage = () => {
    const { t } = useI18n()
    const role = useSelector((state) => state.HRReducer?.role)
    const canWrite = !isHRViewer(role)
    const { data, loading, error, refetch } = useFetchList(HRRequestEndPoints.GETALL)
    const hrId = useHRId()
    const [actionError, setActionError] = useState("")
    const [busyId, setBusyId] = useState("")

    const updateStatus = async (requestID, status) => {
        if (!hrId) {
            setActionError(t('hr.hrIdentityMissing'))
            return
        }
        setBusyId(requestID)
        setActionError("")
        try {
            await apiService.patch(
                HRRequestEndPoints.HR_UPDATE,
                { requestID, approvedby: hrId, status },
                { withCredentials: true }
            )
            refetch()
        } catch (err) {
            if (err?.response?.status === 401) {
                window.location.href = "/auth/HR/login"
                return
            }
            setActionError(err?.response?.data?.message || t('hr.actionFailed'))
        } finally {
            setBusyId("")
        }
    }

    const statusLabel = (status) => status === "Approved"
        ? t('hr.leave.approved')
        : status === "Rejected" || status === "Denied"
            ? t('hr.leave.rejected')
            : status === "Pending" ? t('hr.leave.pending') : status

    const columns = [
        { key: "requesttitle", label: t('hr.request.title') },
        { key: "requestconent", label: t('hr.request.content') },
        {
            key: "employee",
            label: t('hr.employeeName'),
            render: (row) => row?.employee
                ? `${row.employee.firstname ?? ""} ${row.employee.lastname ?? ""}`.trim() || "-"
                : "-",
        },
        { key: "status", label: t('common.status'), render: (row) => <StatusBadge status={row?.status} label={statusLabel(row?.status)} /> },
        {
            key: "actions",
            label: t('common.actions'),
            render: (row) => row?.status === "Pending" && canWrite ? (
                <div className="hqb-request-actions flex gap-2">
                    <button
                        type="button"
                        disabled={busyId === row._id}
                        onClick={() => updateStatus(row._id, "Approved")}
                        className="hqb-btn-approve px-2 py-1 rounded-md bg-blue-700 text-white text-xs disabled:opacity-50"
                    >
                        {t('hr.leave.approve')}
                    </button>
                    <button
                        type="button"
                        disabled={busyId === row._id}
                        onClick={() => updateStatus(row._id, "Denied")}
                        className="hqb-btn-reject px-2 py-1 rounded-md border border-red-600 text-red-600 text-xs disabled:opacity-50"
                    >
                        {t('hr.leave.reject')}
                    </button>
                </div>
            ) : "-",
        },
    ]

    return (
        <div className="hqb-request-page w-full mx-auto my-6 flex flex-col gap-4 h-[94%]">
            <h1 className="hqb-request-heading min-[250px]:text-xl md:text-4xl font-bold">{t('nav.requests')}</h1>
            {(error || actionError) && <p className="hqb-error-text text-red-600">{error || actionError}</p>}
            {loading ? <Loading height="h-64" /> : <GenericTable columns={columns} rows={data} />}
        </div>
    )
}
