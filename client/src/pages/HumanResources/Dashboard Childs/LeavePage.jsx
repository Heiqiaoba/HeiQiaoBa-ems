import { useState } from "react"
import { useSelector } from "react-redux"
import { isHRViewer } from "../../../utils/role"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { useFetchList } from "../../../components/common/Dashboard/useFetchList.js"
import { useHRId } from "../../../components/common/Dashboard/useHRId.js"
import { Loading } from "../../../components/common/loading.jsx"
import { apiService } from "../../../redux/apis/APIService.js"
import { HRLeaveEndPoints } from "../../../redux/apis/APIsEndpoints.js"
import { useI18n } from "../../../i18n/index.jsx"

const formatDate = (value) => value ? new Date(value).toLocaleDateString() : "-"

const StatusBadge = ({ status, label }) => (
    <span className={`hqb-status-badge px-2 py-1 rounded-full text-xs font-bold ${status === "Approved" ? "bg-green-100 text-green-800" : status === "Rejected" ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800"}`}>
        {status ? (label ?? status) : "-"}
    </span>
)

export const LeavePage = () => {
    const { t } = useI18n()
    const role = useSelector((state) => state.HRReducer?.role)
    const canWrite = !isHRViewer(role)
    const statusLabel = (status) => status === "Approved"
        ? t('hr.leave.approved')
        : status === "Rejected" ? t('hr.leave.rejected')
            : status === "Pending" ? t('hr.leave.pending') : status
    const { data, loading, error, refetch } = useFetchList(HRLeaveEndPoints.GETALL)
    const hrId = useHRId()
    const [actionError, setActionError] = useState("")
    const [busyId, setBusyId] = useState("")

    const updateStatus = async (leaveID, status) => {
        if (!hrId) {
            setActionError(t('hr.hrIdentityMissing'))
            return
        }
        setBusyId(leaveID)
        setActionError("")
        try {
            await apiService.patch(
                HRLeaveEndPoints.HR_UPDATE,
                { leaveID, status, HRID: hrId },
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

    const columns = [
        {
            key: "employee",
            label: t('hr.employeeName'),
            render: (row) => row?.employee
                ? `${row.employee.firstname ?? ""} ${row.employee.lastname ?? ""}`.trim() || "-"
                : "-",
        },
        { key: "title", label: t('hr.leaveTypeTitle') },
        {
            key: "startdate",
            label: t('hr.leaveDateRange'),
            render: (row) => `${formatDate(row?.startdate)} ~ ${formatDate(row?.enddate)}`,
        },
        { key: "reason", label: t('hr.leave.reason') },
        { key: "status", label: t('common.status'), render: (row) => <StatusBadge status={row?.status} label={statusLabel(row?.status)} /> },
        {
            key: "actions",
            label: t('common.actions'),
            render: (row) => row?.status === "Pending" && canWrite ? (
                <div className="hqb-leave-actions flex gap-2">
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
                        onClick={() => updateStatus(row._id, "Rejected")}
                        className="hqb-btn-reject px-2 py-1 rounded-md border border-red-600 text-red-600 text-xs disabled:opacity-50"
                    >
                        {t('hr.leave.reject')}
                    </button>
                </div>
            ) : "-",
        },
    ]

    return (
        <div className="hqb-leave-page w-full mx-auto my-6 flex flex-col gap-4 h-[94%]">
            <h1 className="hqb-leave-heading min-[250px]:text-xl md:text-4xl font-bold">{t('nav.leaves')}</h1>
            {(error || actionError) && <p className="hqb-error-text text-red-600">{error || actionError}</p>}
            {loading ? <Loading height="h-64" /> : <GenericTable columns={columns} rows={data} />}
        </div>
    )
}
