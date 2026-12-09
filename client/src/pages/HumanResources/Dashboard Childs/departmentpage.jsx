import { useEffect, useMemo, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Building2, Users, Megaphone, Pencil, Trash2, Search, ArrowLeft, LayoutGrid, List, ChevronLeft, ChevronRight } from "lucide-react"
import { HandleGetHRDepartments, HandlePatchHRDepartments, HandleDeleteHRDepartments } from "../../../redux/Thunks/HRDepartmentPageThunk.js"
import { Loading } from "../../../components/common/loading.jsx"
import { CreateDepartmentDialogBox, EmployeesIDSDialogBox, RemoveEmployeeFromDepartmentDialogBox } from "../../../components/common/Dashboard/dialogboxes.jsx"
import { useI18n } from "../../../i18n/index.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { PageHeader, StatCard, EmptyState } from "../../../components/common/ui-kit.jsx"
import { useToast } from "../../../hooks/use-toast.js"

const ACCENTS = [
    { bar: "bg-indigo-500", icon: "bg-indigo-50 text-indigo-600" },
    { bar: "bg-emerald-500", icon: "bg-emerald-50 text-emerald-600" },
    { bar: "bg-amber-500", icon: "bg-amber-50 text-amber-600" },
    { bar: "bg-violet-500", icon: "bg-violet-50 text-violet-600" },
    { bar: "bg-sky-500", icon: "bg-sky-50 text-sky-600" },
]

export const HRDepartmentPage = () => {
    const { t } = useI18n()
    const { toast } = useToast()
    const dispatch = useDispatch()
    const state = useSelector((s) => s.HRDepartmentPageReducer)
    const role = useSelector((s) => s.HRReducer?.role)
    const canWrite = role !== "HR-Viewer"
    const [selectedId, setSelectedId] = useState(null)
    const [query, setQuery] = useState("")
    const [memberQuery, setMemberQuery] = useState("")
    const [memberView, setMemberView] = useState("auto") // auto | grid | table
    const [memberPage, setMemberPage] = useState(1)
    const PAGE_SIZE = 10

    useEffect(() => {
        dispatch(HandleGetHRDepartments({ apiroute: "GETALL" }))
    }, [dispatch])

    useEffect(() => {
        if (state.fetchData) dispatch(HandleGetHRDepartments({ apiroute: "GETALL" }))
        if (state.error.status) toast({ variant: "destructive", title: t('hr.errorTitle'), description: `${state.error.message}` })
        if (state.success.status) toast({ title: t('hr.successTitle'), description: state.success.message })
    }, [state.fetchData, state.error, state.success, dispatch, t, toast])

    const departments = Array.isArray(state.data) ? state.data : []
    const selected = useMemo(() => departments.find((d) => d._id === selectedId) ?? null, [departments, selectedId])
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        return departments.filter((d) => !q || (d.name ?? "").toLowerCase().includes(q) || (d.description ?? "").toLowerCase().includes(q))
    }, [departments, query])

    const totalEmployees = departments.reduce((sum, d) => sum + (Array.isArray(d.employees) ? d.employees.length : 0), 0)

    // 成员搜索/分页：人少用卡片、人多默认表格，避免长列表
    const allMembers = selected?.employees ?? []
    const filteredMembers = useMemo(() => {
        const q = memberQuery.trim().toLowerCase()
        if (!q) return allMembers
        return allMembers.filter((e) => {
            const name = `${e.firstname ?? ""} ${e.lastname ?? ""}`.toLowerCase()
            return name.includes(q) || (e.email ?? "").toLowerCase().includes(q)
        })
    }, [allMembers, memberQuery])
    const effectiveView = memberView === "auto" ? (allMembers.length > 6 ? "table" : "grid") : memberView
    const totalPages = Math.max(1, Math.ceil(filteredMembers.length / PAGE_SIZE))
    const safePage = Math.min(memberPage, totalPages)
    const pageMembers = filteredMembers.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

    const handleRename = () => {
        if (!selected) return
        const newName = window.prompt(t('hr.newDepartmentName'), selected.name)
        if (!newName?.trim()) return
        dispatch(HandlePatchHRDepartments({ apiroute: "UPDATE", data: { departmentID: selected._id, UpdatedDepartment: { name: newName.trim(), description: selected.description } } }))
    }

    const handleDelete = () => {
        if (!selected) return
        if (!window.confirm(t('hr.deleteDepartmentConfirm', selected.name))) return
        dispatch(HandleDeleteHRDepartments({ apiroute: "DELETE", data: { departmentID: selected._id, action: "delete-department" } }))
        setSelectedId(null)
    }

    const openDepartment = (id) => {
        setSelectedId(id)
        setMemberQuery("")
        setMemberPage(1)
        setMemberView("auto")
    }

    if (state.isLoading && departments.length === 0) return <Loading />

    return (
        <div className="hqb-page">
            <PageHeader
                title={t('nav.departments')}
                subtitle={t('hr.employeesCount', totalEmployees)}
                actions={<CanWrite><CreateDepartmentDialogBox /></CanWrite>}
            />

            <div className="hqb-grid-stats mb-6">
                <StatCard label={t('hr.stat.departments')} value={departments.length} icon={Building2} tone="indigo" />
                <StatCard label={t('hr.stat.employees')} value={totalEmployees} icon={Users} tone="sky" />
            </div>

            {selected ? (
                /* ===== 详情视图 ===== */
                <div className="hqb-card overflow-hidden">
                    <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <button onClick={() => setSelectedId(null)} className="hqb-btn-ghost gap-1.5"><ArrowLeft size={16} /> {t('common.all')}</button>
                            <span className="h-6 w-px bg-slate-200" />
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">{selected.name}</h2>
                                <p className="mt-0.5 text-sm text-slate-500">{selected.description}</p>
                            </div>
                        </div>
                        {canWrite && (
                            <div className="flex items-center gap-2">
                                <EmployeesIDSDialogBox DepartmentID={selected._id} />
                                <button onClick={handleRename} className="hqb-btn-secondary gap-1.5"><Pencil size={15} /> {t('common.update')}</button>
                                <button onClick={handleDelete} className="hqb-btn-danger gap-1.5"><Trash2 size={15} /> {t('common.delete')}</button>
                            </div>
                        )}
                    </div>

                    <div className="p-6">
                        {/* 成员标题 + 工具栏 */}
                        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                <Users size={16} className="text-indigo-500" />
                                {t('hr.employeesCount', allMembers.length)}
                            </h3>
                            {allMembers.length > 0 && (
                                <div className="flex items-center gap-2">
                                    <div className="relative">
                                        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input value={memberQuery} onChange={(e) => { setMemberQuery(e.target.value); setMemberPage(1) }} placeholder={t('common.search')} className="hqb-input h-9 w-44 pl-9 text-xs" />
                                    </div>
                                    <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
                                        <button onClick={() => setMemberView("grid")} title="Grid" className={`flex h-8 w-8 items-center justify-center rounded-md transition ${effectiveView === "grid" ? "bg-indigo-50 text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}><LayoutGrid size={15} /></button>
                                        <button onClick={() => setMemberView("table")} title="Table" className={`flex h-8 w-8 items-center justify-center rounded-md transition ${effectiveView === "table" ? "bg-indigo-50 text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}><List size={15} /></button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {filteredMembers.length === 0 ? (
                            <EmptyState icon={Users} message={memberQuery ? t('common.nodata') : t('common.nodata')} />
                        ) : effectiveView === "grid" ? (
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {pageMembers.map((emp, i) => (
                                    <div key={emp._id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-indigo-200 hover:shadow-sm">
                                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${ACCENTS[i % ACCENTS.length].icon}`}>
                                            {(emp.firstname?.[0] ?? "")}{(emp.lastname?.[0] ?? "")}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-slate-800">{`${emp.firstname ?? ""} ${emp.lastname ?? ""}`.trim()}</p>
                                            <p className="truncate text-xs text-slate-400">{emp.email}</p>
                                        </div>
                                        {canWrite && <RemoveEmployeeFromDepartmentDialogBox DepartmentName={selected.name} DepartmentID={selected._id} EmployeeID={emp._id} />}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-xl border border-slate-200">
                                <table className="hqb-table">
                                    <thead>
                                        <tr>
                                            <th>{t('hr.fullName')}</th>
                                            <th>{t('auth.email')}</th>
                                            <th>{t('hr.contactNumber')}</th>
                                            {canWrite && <th className="text-right">{t('hr.modifyEmployee')}</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pageMembers.map((emp, i) => (
                                            <tr key={emp._id}>
                                                <td>
                                                    <div className="flex items-center gap-3">
                                                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${ACCENTS[i % ACCENTS.length].icon}`}>
                                                            {(emp.firstname?.[0] ?? "")}{(emp.lastname?.[0] ?? "")}
                                                        </span>
                                                        <span className="font-medium text-slate-900">{`${emp.firstname ?? ""} ${emp.lastname ?? ""}`.trim()}</span>
                                                    </div>
                                                </td>
                                                <td className="text-slate-500">{emp.email}</td>
                                                <td className="text-slate-500">{emp.contactnumber ?? "-"}</td>
                                                {canWrite && <td className="text-right"><RemoveEmployeeFromDepartmentDialogBox DepartmentName={selected.name} DepartmentID={selected._id} EmployeeID={emp._id} /></td>}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* 分页 */}
                        {filteredMembers.length > PAGE_SIZE && (
                            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                                <span>{filteredMembers.length} {t('hr.stat.employees')} · {safePage}/{totalPages}</span>
                                <div className="flex items-center gap-1">
                                    <button disabled={safePage <= 1} onClick={() => setMemberPage(safePage - 1)} className="hqb-btn-secondary h-8 px-2 disabled:opacity-40"><ChevronLeft size={15} /></button>
                                    <button disabled={safePage >= totalPages} onClick={() => setMemberPage(safePage + 1)} className="hqb-btn-secondary h-8 px-2 disabled:opacity-40"><ChevronRight size={15} /></button>
                                </div>
                            </div>
                        )}

                        <h3 className="mb-4 mt-8 flex items-center gap-2 text-sm font-semibold text-slate-700">
                            <Megaphone size={16} className="text-amber-500" />
                            {t('hr.noticeCount', selected.notice?.length ?? 0)}
                        </h3>
                        {selected.notice?.length > 0 ? (
                            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                                {selected.notice.map((n, i) => (
                                    <li key={n._id ?? i} className="flex items-center justify-between gap-3 px-4 py-3">
                                        <span className="truncate text-sm font-medium text-slate-700">{n.title}</span>
                                        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">{n.audience}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <EmptyState icon={Megaphone} message={t('common.nodata')} />
                        )}
                    </div>
                </div>
            ) : (
                /* ===== 列表视图 ===== */
                <>
                    <div className="mb-5 flex items-center gap-3">
                        <div className="relative w-full max-w-xs">
                            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('hr.searchDepartments')} className="hqb-input pl-9" />
                        </div>
                    </div>
                    {filtered.length === 0 ? (
                        <div className="hqb-card"><EmptyState icon={Building2} message={t('common.nodata')} /></div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {filtered.map((d, i) => {
                                const accent = ACCENTS[i % ACCENTS.length]
                                return (
                                    <button key={d._id} onClick={() => openDepartment(d._id)} className="hqb-card group overflow-hidden text-left transition-all hover:-translate-y-0.5 hover:shadow-md">
                                        <div className={`h-1.5 w-full ${accent.bar}`} />
                                        <div className="p-5">
                                            <div className="flex items-start justify-between gap-3">
                                                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent.icon}`}>
                                                    <Building2 size={21} />
                                                </span>
                                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{t('hr.employeesCount', d.employees?.length ?? 0)}</span>
                                            </div>
                                            <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-indigo-600">{d.name}</h3>
                                            <p className="mt-1 line-clamp-2 text-sm text-slate-500">{d.description}</p>
                                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400">
                                                <span className="inline-flex items-center gap-1"><Users size={13} /> {d.employees?.length ?? 0}</span>
                                                <span className="inline-flex items-center gap-1"><Megaphone size={13} /> {d.notice?.length ?? 0}</span>
                                            </div>
                                        </div>
                                    </button>
                                )
                            })}
                        </div>
                    )}
                </>
            )}
        </div>
    )
}
