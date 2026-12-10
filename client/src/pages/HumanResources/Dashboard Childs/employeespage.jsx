import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Users, UserCheck, Building2, Search, Mail, Phone } from "lucide-react"
import { HandleGetHREmployees } from "../../../redux/Thunks/HREmployeesThunk.js"
import { Loading } from "../../../components/common/loading.jsx"
import { AddEmployeesDialogBox, EmployeeDetailsDialogBox, DeleteEmployeeDialogBox } from "../../../components/common/Dashboard/dialogboxes.jsx"
import { useI18n } from "../../../i18n/index.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { PageHeader, StatCard, StatusBadge, EmptyState } from "../../../components/common/ui-kit.jsx"
import { CrudDialog } from "../../../components/common/CrudDialog.jsx"
import { apiService } from "../../../redux/apis/APIService.js"
import { HREmployeesPageEndPoints } from "../../../redux/apis/APIsEndpoints.js"

const AVATAR_TONES = ["bg-indigo-100 text-indigo-700", "bg-emerald-100 text-emerald-700", "bg-amber-100 text-amber-700", "bg-violet-100 text-violet-700", "bg-sky-100 text-sky-700", "bg-rose-100 text-rose-700"]

export const HREmployeesPage = () => {
    const { t } = useI18n()
    const dispatch = useDispatch()
    const HRState = useSelector((state) => state.HREmployeesPageReducer)
    const role = useSelector((state) => state.HRReducer?.role)
    const canWrite = role !== "HR-Viewer"
    const [query, setQuery] = useState("")
    const [deptFilter, setDeptFilter] = useState("all")

    useEffect(() => {
        if (HRState.fetchData) dispatch(HandleGetHREmployees({ apiroute: "GETALL" }))
    }, [HRState.fetchData, dispatch])

    useEffect(() => {
        dispatch(HandleGetHREmployees({ apiroute: "GETALL" }))
    }, [dispatch])

    const employees = Array.isArray(HRState.data) ? HRState.data : []
    const departments = useMemo(() => {
        const map = new Map()
        employees.forEach((e) => {
            const d = e?.department
            if (d?._id && !map.has(d._id)) map.set(d._id, { _id: d._id, name: d.name })
        })
        return [...map.values()]
    }, [employees])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return employees.filter((e) => {
            const name = `${e.firstname ?? ""} ${e.lastname ?? ""}`.toLowerCase()
            const email = (e.email ?? "").toLowerCase()
            const matchQuery = !q || name.includes(q) || email.includes(q)
            const matchDept = deptFilter === "all" || e?.department?._id === deptFilter
            return matchQuery && matchDept
        })
    }, [employees, query, deptFilter])

    const verifiedCount = employees.filter((e) => e.isverified).length

    if (HRState.isLoading) return <Loading />

    return (
        <div className="hqb-page">
            <PageHeader
                title={t('nav.employees')}
                subtitle={t('hr.employeesCount', employees.length)}
                actions={<CanWrite><AddEmployeesDialogBox /></CanWrite>}
            />

            {/* 统计卡片 */}
            <div className="hqb-grid-stats mb-6">
                <StatCard label={t('hr.stat.employees')} value={employees.length} icon={Users} tone="indigo" />
                <StatCard label={t('hr.verified')} value={verifiedCount} icon={UserCheck} tone="emerald" />
                <StatCard label={t('hr.stat.departments')} value={departments.length} icon={Building2} tone="sky" />
            </div>

            {/* 主表格卡片 */}
            <div className="hqb-card overflow-hidden">
                {/* 工具栏 */}
                <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-xs">
                        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('common.search')} className="hqb-input pl-9" />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button onClick={() => setDeptFilter("all")} className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${deptFilter === "all" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                            {t('common.all')}
                        </button>
                        {departments.map((d) => (
                            <button key={d._id} onClick={() => setDeptFilter(d._id)} className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${deptFilter === d._id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                                {d.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 表格 */}
                <div className="overflow-x-auto">
                    <table className="hqb-table">
                        <thead>
                            <tr>
                                <th>{t('hr.fullName')}</th>
                                <th>{t('hr.employees.employeeid')}</th>
                                <th>{t('hr.employees.position')}</th>
                                <th>{t('auth.email')}</th>
                                <th>{t('common.department')}</th>
                                <th>{t('hr.contactNumber')}</th>
                                <th>{t('common.status')}</th>
                                <th className="text-right">{t('hr.modifyEmployee')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 ? (
                                <tr><td colSpan={8} className="px-0"><EmptyState icon={Users} message={t('common.nodata')} /></td></tr>
                            ) : filtered.map((e, index) => (
                                <tr key={e._id}>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${AVATAR_TONES[index % AVATAR_TONES.length]}`}>
                                                {(e.firstname?.[0] ?? "")}{(e.lastname?.[0] ?? "")}
                                            </span>
                                            <span className="font-medium text-slate-900">{`${e.firstname ?? ""} ${e.lastname ?? ""}`.trim() || "-"}</span>
                                        </div>
                                    </td>
                                    <td><span className="text-slate-600">{e.employeeid || "-"}</span></td>
                                    <td>
                                        <div className="flex flex-col">
                                            <span className="text-slate-700">{e.position || "-"}</span>
                                            {e.employmenttype && <span className="text-xs text-slate-400">{t(`hr.employees.et.${e.employmenttype}`)}</span>}
                                        </div>
                                    </td>
                                    <td><span className="inline-flex items-center gap-1.5 text-slate-600"><Mail size={13} className="text-slate-400" />{e.email}</span></td>
                                    <td>{e?.department?.name ? <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">{e.department.name}</span> : <span className="text-slate-400">-</span>}</td>
                                    <td><span className="inline-flex items-center gap-1.5 text-slate-600"><Phone size={13} className="text-slate-400" />{e.contactnumber}</span></td>
                                    <td><StatusBadge status={e.isverified ? "active" : "pending"} label={e.isverified ? t('common.yes') : t('common.no')} /></td>
                                    <td>
                                        <div className="flex items-center justify-end gap-1">
                                            <EmployeeDetailsDialogBox EmployeeID={e._id} />
                                            {canWrite && (
                                                <>
                                                    <CrudDialog
                                                        mode="edit"
                                                        title={t('hr.modifyEmployee')}
                                                        triggerLabel={t('common.update')}
                                                        fields={[
                                                            { name: "employeeid", label: t('hr.employees.employeeid') },
                                                            { name: "dateofjoining", label: t('hr.employees.dateofjoining'), type: "date" },
                                                            { name: "position", label: t('hr.employees.position') },
                                                            { name: "employmenttype", label: t('hr.employees.employmenttype'), type: "select", options: [
                                                                { value: "Full-time", label: t('hr.employees.et.Full-time') },
                                                                { value: "Part-time", label: t('hr.employees.et.Part-time') },
                                                                { value: "Contract", label: t('hr.employees.et.Contract') },
                                                                { value: "Intern", label: t('hr.employees.et.Intern') },
                                                            ] },
                                                            { name: "employmentstatus", label: t('hr.employees.employmentstatus') ?? "Employment Status", type: "select", options: [
                                                                { value: "Active", label: t('hr.employees.st.Active') ?? "Active" },
                                                                { value: "Inactive", label: t('hr.employees.st.Inactive') ?? "Inactive" },
                                                            ] },
                                                            { name: "firstname", label: t('hr.firstname'), required: true },
                                                            { name: "lastname", label: t('hr.lastname'), required: true },
                                                            { name: "email", label: t('auth.email'), type: "email", required: true },
                                                            { name: "contactnumber", label: t('hr.contactNumber'), required: true },
                                                        ]}
                                                        initial={{
                                                            firstname: e.firstname,
                                                            lastname: e.lastname,
                                                            email: e.email,
                                                            contactnumber: e.contactnumber,
                                                            employeeid: e.employeeid || "",
                                                            dateofjoining: e.dateofjoining ? String(e.dateofjoining).slice(0, 10) : "",
                                                            position: e.position || "",
                                                            employmenttype: e.employmenttype || "Full-time",
                                                            employmentstatus: e.employmentstatus || "Active",
                                                        }}
                                                        onSubmit={async (v) => {
                                                            await apiService.patch(HREmployeesPageEndPoints.UPDATE, { employeeID: e._id, UpdatedData: v }, { withCredentials: true })
                                                            dispatch(HandleGetHREmployees({ apiroute: "GETALL" }))
                                                        }}
                                                    />
                                                    <DeleteEmployeeDialogBox EmployeeID={e._id} />
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
                    {t('hr.employeesCount', filtered.length)}
                </div>
            </div>
        </div>
    )
}
