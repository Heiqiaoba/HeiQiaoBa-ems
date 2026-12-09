import {
    Dialog,
    DialogContent,
    DialogClose,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { CommonStateHandler } from "../../../utils/commonhandler.js"
import { useDispatch, useSelector } from "react-redux"
import { FormSubmitToast } from "./Toasts.jsx"
import { Loading } from "../loading.jsx"
import { HandleDeleteHREmployees } from "../../../redux/Thunks/HREmployeesThunk.js"
import { HandlePostHRDepartments, HandlePatchHRDepartments, HandleDeleteHRDepartments } from "../../../redux/Thunks/HRDepartmentPageThunk.js"
import { useToast } from "../../../hooks/use-toast.js"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    } from "@/components/ui/command"
import { fetchEmployeesIDs } from "../../../redux/Thunks/EmployeesIDsThunk.js"
import { useI18n } from "../../../i18n/index.jsx"


export const AddEmployeesDialogBox = () => {
    const { t } = useI18n()
    const [formdata, setformdata] = useState({
        firstname: "",
        lastname: "",
        email: "",
        contactnumber: "",
        textpassword: "",
        password: "",
    })

    const handleformchange = (event) => {
        CommonStateHandler(formdata, setformdata, event)
    }

    return (
        <div className="hqb-AddEmployees-content">
            <Dialog>
                <DialogTrigger className="hqb-btn-primary">{t('hr.addEmployees')}</DialogTrigger>
                <DialogContent className="max-w-2xl">
                    <div className="hqb-add-employees-container flex flex-col gap-5">
                        <div className="mb-2">
                            <h1 className="text-lg font-bold text-slate-900">{t('hr.employeeInfo')}</h1>
                        </div>
                        <div className="hqb-form-container grid md:grid-cols-2 min-[250px]:grid-cols-1 gap-4">
                            <div className="hqb-form-group flex flex-col gap-3">
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="firstname" className="hqb-label">{t('hr.firstname')}</label>
                                    <input type="text"
                                        id="firstname"
                                        className="hqb-input"
                                        name="firstname"
                                        value={formdata.firstname}
                                        onChange={handleformchange} />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="lastname" className="hqb-label">{t('hr.lastname')}</label>
                                    <input type="text"
                                        id="lastanme"
                                        className="hqb-input"
                                        name="lastname"
                                        value={formdata.lastname}
                                        onChange={handleformchange} />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="email" className="hqb-label">{t('auth.email')}</label>
                                    <input type="email"
                                        id="email" required={true} className="hqb-input"
                                        name="email"
                                        value={formdata.email}
                                        onChange={handleformchange} />
                                </div>
                            </div>
                            <div className="hqb-form-group flex flex-col gap-3">
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="contactnumber" className="hqb-label">{t('hr.contactNumber')}</label>
                                    <input type="number"
                                        id="contactnumber" className="hqb-input"
                                        name="contactnumber"
                                        value={formdata.contactnumber}
                                        onChange={handleformchange} />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="password" className="hqb-label">{t('auth.password')}</label>
                                    <input type="password"
                                        id="password" className="hqb-input"
                                        name="password"
                                        value={formdata.password}
                                        onChange={handleformchange} />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="text-password" className="hqb-label">{t('auth.confirmPassword')}</label>
                                    <input type="password"
                                        id="text-password" required={true} className="hqb-input"
                                        name="textpassword"
                                        value={formdata.textpassword}
                                        onChange={handleformchange} />
                                </div>
                            </div>
                        </div>
                        <div className="hqb-add-button flex items-center justify-center">
                            <FormSubmitToast formdata={formdata} />
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export const EmployeeDetailsDialogBox = ({ EmployeeID }) => {
    const { t } = useI18n()
    const HREmployeesState = useSelector((state) => state.HREmployeesPageReducer)
    const employee = HREmployeesState.data?.find((item) => item._id === EmployeeID)
    if (!employee) return null

    const fullName = `${employee.firstname ?? ""} ${employee.lastname ?? ""}`.trim()
    const initials = `${employee.firstname?.[0] ?? ""}${employee.lastname?.[0] ?? ""}`.toUpperCase()
    const stats = [
        { label: t('hr.noticeColon'), value: employee.notice?.length ?? 0, tone: "bg-amber-50 text-amber-700" },
        { label: t('hr.salaryRecordsColon'), value: employee.salary?.length ?? 0, tone: "bg-emerald-50 text-emerald-700" },
        { label: t('hr.leaveRequestsColon'), value: employee.leaverequest?.length ?? 0, tone: "bg-sky-50 text-sky-700" },
        { label: t('hr.requestsColon'), value: employee.generaterequest?.length ?? 0, tone: "bg-violet-50 text-violet-700" },
    ]
    const info = [
        { label: t('auth.email'), value: employee.email, icon: "✉" },
        { label: t('hr.contactNumber'), value: employee.contactnumber, icon: "☎" },
        { label: t('common.department'), value: employee.department?.name ?? t('hr.notSpecified'), icon: "🏢" },
        { label: t('hr.emailVerifyColon'), value: employee.isverified ? t('hr.verified') : t('hr.notVerified'), icon: "✓" },
    ]

    return (
        <Dialog>
            <DialogTrigger className="hqb-btn-secondary text-sm">{t('common.view')}</DialogTrigger>
            <DialogContent className="max-w-xl p-0">
                {/* 头部：头像 + 姓名 + 状态 */}
                <div className="relative overflow-hidden rounded-t-2xl bg-gradient-to-br from-indigo-600 to-violet-700 px-6 py-7 text-white">
                    <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
                    <div className="relative flex items-center gap-4">
                        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-2xl font-bold ring-2 ring-white/40">{initials}</span>
                        <div>
                            <h2 className="text-2xl font-bold">{fullName || "-"}</h2>
                            <p className="mt-1 flex items-center gap-2 text-sm text-indigo-100">
                                <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">{employee.role}</span>
                                <span>· {employee.email}</span>
                            </p>
                        </div>
                    </div>
                </div>

                <div className="space-y-5 p-6">
                    {/* 统计 */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {stats.map((s, i) => (
                            <div key={i} className="rounded-xl border border-slate-200 p-3 text-center">
                                <p className={`text-xl font-bold ${s.tone.split(" ")[1]}`}>{s.value}</p>
                                <p className="mt-1 text-[11px] leading-tight text-slate-500">{s.label.replace("：", "")}</p>
                            </div>
                        ))}
                    </div>

                    {/* 基本信息 */}
                    <div>
                        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">{t('hr.employeeInfo')}</h3>
                        <div className="grid gap-2 sm:grid-cols-2">
                            {info.map((row, i) => (
                                <div key={i} className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5">
                                    <span className="text-base leading-none">{row.icon}</span>
                                    <div className="min-w-0">
                                        <p className="text-[11px] text-slate-400">{row.label.replace("：", "")}</p>
                                        <p className="truncate text-sm font-medium text-slate-800">{row.value || "-"}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export const DeleteEmployeeDialogBox = ({ EmployeeID }) => {
    const { t } = useI18n()
    const dispatch = useDispatch()
    const DeleteEmployee = (EMID) => {
        dispatch(HandleDeleteHREmployees({ apiroute: `DELETE.${EMID}` }))
    }
    return (
        <div className="hqb-delete-employee-dialog-container">
            <Dialog>
                <DialogTrigger className="hqb-btn-primary text-sm">{t('common.delete')}</DialogTrigger>
                <DialogContent className="max-w-md">
                    <div className="flex flex-col justify-center items-center gap-4">
                        <p className="text-lg font-bold min-[250px]:text-center">{t('hr.deleteEmployeeConfirm')}</p>
                        <div className="hqb-delete-employee-button-group flex gap-2">
                            <DialogClose asChild>
                                <Button className="hqb-btn-sm hqb-btn-blue-700 text-md border-2 min-[250px]:px-2 min-[250px]:py-1 sm:px-1 sm:py-0.5 xl:px-2 xl:py-1 rounded-md hqb-btn-danger" onClick={() => DeleteEmployee(EmployeeID)}>{t('common.delete')}</Button>
                            </DialogClose>
                            <DialogClose asChild>
                                <Button className="hqb-btn-sm hqb-btn-blue-700 text-md border-2 min-[250px]:px-2 min-[250px]:py-1 sm:px-1 sm:py-0.5 xl:px-2 xl:py-1 rounded-md bg-green-700 border-green-700 hover:bg-transparent hover:text-green-700">{t('common.cancel')}</Button>
                            </DialogClose>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}



export const CreateDepartmentDialogBox = () => {
    const { t } = useI18n()
    const { toast } = useToast()
    const dispatch = useDispatch()
    const [formdata, setformdata] = useState({
        name: "",
        description: ""
    })

    const handleformchange = (event) => {
        CommonStateHandler(formdata, setformdata, event)
    }

    const CreateDepartment = () => {
        dispatch(HandlePostHRDepartments({ apiroute: "CREATE", data: formdata }))
        setformdata({
            name: "",
            description: ""
        })
    }

    const ShowToast = () => {
        toast({
            variant: "destructive",
            title: t('hr.errorTitle'),
            description: t('hr.allFieldsRequiredDepartment'),
        })
    }

    return (
        <Dialog>
            <DialogTrigger className="hqb-btn-primary">{t('hr.createDepartment')}</DialogTrigger>
            <DialogContent className="max-w-md">
                <div className="hqb-create-department-container flex flex-col gap-4">
                    <div className="hqb-create-department-heading">
                        <h1 className="text-lg font-bold text-slate-900">{t('hr.createDepartment')}</h1>
                    </div>
                    <div className="hqb-create-department-form flex flex-col gap-4">
                        <div className="hqb-form-group flex flex-col gap-3">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="departmentname" className="hqb-label">{t('hr.departmentName')}</label>
                                <input type="text"
                                    id="departmentname"
                                    name="name"
                                    value={formdata.name}
                                    onChange={handleformchange}
                                    placeholder={t('hr.enterDepartmentName')}
                                    className="hqb-input" />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="departmentdescription" className="hqb-label">{t('hr.departmentDescription')}</label>
                                <textarea
                                    id="departmentdescription"
                                    name="description"
                                    value={formdata.description}
                                    onChange={handleformchange}
                                    className="hqb-input h-[100px]"
                                    placeholder={t('hr.enterDepartmentDescription')}></textarea>
                            </div>
                        </div>
                        <div className="hqb-create-department-button flex justify-center items-center">
                            {
                                (formdata.name.trim().length === 0 || formdata.description.trim().length === 0) ? <Button className="hqb-btn-primary text-sm" onClick={() => ShowToast()}>{t('hr.create')}</Button> :
                                    <DialogClose asChild>
                                        <Button className="hqb-btn-primary text-sm" onClick={() => CreateDepartment()}>{t('hr.create')}</Button>
                                    </DialogClose>
                            }
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}



export const EmployeesIDSDialogBox = ({ DepartmentID }) => {
    const { t } = useI18n()
    const EmployeesIDState = useSelector((state) => state.EMployeesIDReducer)
    const dispatch = useDispatch()
    const [SelectedEmployeesData, Set_selectedEmployeesData] = useState({
        departmentID: DepartmentID,
        employeeIDArray: [],
    })

    const SelectEmployees = (EMID) => {
        // 不可变更新：不能 mutate 原数组，否则 React 不会重渲染且提交的数据为空
        Set_selectedEmployeesData((prev) => ({
            ...prev,
            employeeIDArray: prev.employeeIDArray.includes(EMID)
                ? prev.employeeIDArray.filter((item) => item !== EMID)
                : [...prev.employeeIDArray, EMID],
        }))
    }

    const ClearSelectedEmployeesData = () => {
        Set_selectedEmployeesData({
            departmentID: DepartmentID,
            employeeIDArray: []
        })
    }

    const SetEmployees = () => {
        dispatch(HandlePatchHRDepartments({ apiroute: "UPDATE", data: SelectedEmployeesData }))
        ClearSelectedEmployeesData()
    }


    useEffect(() => {
        Set_selectedEmployeesData(
            {
                departmentID: DepartmentID,
                employeeIDArray: [],
            }
        )
    }, [DepartmentID])

    return (
        <div className="hqb-employeeIDs-box-container">
            <Dialog>
                <DialogTrigger className="px-4 py-2 font-bold m-2 hqb-btn-primary min-[250px]:text-xs md:text-sm lg:text-lg" onClick={() => dispatch(fetchEmployeesIDs({ apiroute: "GETALL" }))}>{t('hr.addEmployees')}</DialogTrigger>
                <DialogContent className="max-w-md">
                    {EmployeesIDState.isLoading ? <Loading height={"h-auto"} /> : <div className="hqb-employeeID-checkbox-container flex flex-col gap-4">
                        <div>
                            <h1 className="text-lg font-bold text-slate-900">{t('hr.selectEmployeesHeading')}</h1>
                        </div>
                        <div className="hqb-employeeID-checkbox-group">
                            <Command className="rounded-lg border shadow-md w-full">
                                <CommandInput placeholder={t('hr.typeEmployeeName')} />
                                <CommandList>
                                    <CommandEmpty>{t('hr.noResultsFound')}</CommandEmpty>
                                    <CommandGroup heading={t('hr.allEmployees')}>
                                        {EmployeesIDState.data ? EmployeesIDState.data.map((item, index) => <CommandItem key={index}>
                                            <div className="hqb-employeeID-checkbox flex justify-center items-center gap-2">
                                                <input type="checkbox" id={`EmployeeID-${index + 1}`} className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" onClick={() => SelectEmployees(item._id)} checked={SelectedEmployeesData.employeeIDArray.includes(item._id)} disabled={item.department ? true : false} />
                                                <label htmlFor={`EmployeeID-${index + 1}`} className="text-lg">{`${item.firstname} ${item.lastname}`} <span className="text-xs mx-0.5 overflow-hidden text-ellipsis">{item.department ? `(${item.department.name})` : null}</span> </label>
                                            </div>
                                        </CommandItem>) : null}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </div>
                        <div className="hqb-employeeID-checkbox-button-group flex justify-center items-center gap-2">
                            <Button className="hqb-btn-primary text-sm" onClick={() => SetEmployees()}>{t('common.add')}</Button>
                            <DialogClose asChild>
                                <Button className="hqb-btn-primary text-sm" onClick={() => ClearSelectedEmployeesData()}>{t('common.cancel')}</Button>
                            </DialogClose>
                        </div>
                    </div>}

                </DialogContent>
            </Dialog>
        </div>
    )
}

export const RemoveEmployeeFromDepartmentDialogBox = ({ DepartmentName, DepartmentID, EmployeeID }) => {
    const { t } = useI18n()
    const dispatch = useDispatch()

    const RemoveEmployee = (EMID) => {
        dispatch(HandleDeleteHRDepartments({ apiroute: "DELETE", data: { departmentID: DepartmentID, employeeIDArray: [EMID], action: "delete-employee" } }))
    }

    return (
        <div className="hqb-remove-employee">
            <Dialog>
                <DialogTrigger className="hqb-btn-primary text-sm">{t('hr.removeEmployee')}</DialogTrigger>
                <DialogContent className="max-w-md">
                    <div className="flex flex-col justify-center items-center gap-4">
                        <p className="text-lg font-bold min-[250px]:text-center">{t('hr.removeEmployeeFromDepartmentConfirm', DepartmentName)}</p>
                        <div className="hqb-delete-employee-button-group flex gap-2">
                            <DialogClose asChild>
                                <Button className="hqb-btn-sm hqb-btn-blue-700 text-md border-2 min-[250px]:px-2 min-[250px]:py-1 sm:px-1 sm:py-0.5 xl:px-2 xl:py-1 rounded-md hqb-btn-danger" onClick={() => RemoveEmployee(EmployeeID)}>{t('hr.removeEmployee')}</Button>
                            </DialogClose>
                            <DialogClose asChild>
                                <Button className="hqb-btn-sm hqb-btn-blue-700 text-md border-2 min-[250px]:px-2 min-[250px]:py-1 sm:px-1 sm:py-0.5 xl:px-2 xl:py-1 rounded-md bg-green-700 border-green-700 hover:bg-transparent hover:text-green-700">{t('common.cancel')}</Button>
                            </DialogClose>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}