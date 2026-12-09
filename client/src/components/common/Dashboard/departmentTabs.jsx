import { Button } from "@/components/ui/button"
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { useState, useEffect } from "react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSelector, useDispatch } from "react-redux"
import { HandleGetHRDepartments, HandlePatchHRDepartments, HandleDeleteHRDepartments } from "../../../redux/Thunks/HRDepartmentPageThunk"
import { Loading } from "../loading.jsx"
import { HeadingBar } from "./ListDesigns.jsx"
import { DepartmentListItems } from "./ListDesigns.jsx"
import { useToast } from "../../../hooks/use-toast.js"
import { EmployeesIDSDialogBox } from "./dialogboxes.jsx"
import { useI18n } from "../../../i18n/index.jsx"
import { CanWrite } from "../CanWrite.jsx"



export const HRDepartmentTabs = () => {
    const { t } = useI18n()
    const { toast } = useToast()
    const HRDepartmentState = useSelector((state) => state.HRDepartmentPageReducer)
    const dispatch = useDispatch()
    // "全部部门"用与语言无关的哨兵值，避免切换语言后 t('hr.allDepartments') 变化导致
    // 选中态失效、find 返回 undefined 从而读取 .name 崩溃。显示时再翻译。
    const ALL_DEPTS = '__ALL_DEPARTMENTS__'
    const [department, setdepartment] = useState(ALL_DEPTS)

    // 根据当前选中的部门名找到完整数据（含 _id），供更新/删除使用
    const currentDepartment = HRDepartmentState.data?.find((item) => item.name === department)

    const handleUpdateDepartment = () => {
        if (!currentDepartment) return
        const newName = window.prompt(t('hr.newDepartmentName'), currentDepartment.name)
        if (!newName || !newName.trim()) return
        dispatch(HandlePatchHRDepartments({
            apiroute: "UPDATE",
            data: {
                departmentID: currentDepartment._id,
                UpdatedDepartment: { name: newName.trim(), description: currentDepartment.description },
            },
        }))
        setdepartment(newName.trim())
    }

    const handleDeleteDepartment = () => {
        if (!currentDepartment) return
        if (!window.confirm(t('hr.deleteDepartmentConfirm', currentDepartment.name))) return
        dispatch(HandleDeleteHRDepartments({
            apiroute: "DELETE",
            data: { departmentID: currentDepartment._id, action: "delete-department" },
        }))
        setdepartment(ALL_DEPTS)
    }

    const departments = []

    if (HRDepartmentState.data) {
        for (let index = 0; index < HRDepartmentState.data.length; index++) {
            departments.push({
                value: HRDepartmentState.data[index].name,
                label: HRDepartmentState.data[index].name
            })
        }
    }

    useEffect(() => {
        if (HRDepartmentState.fetchData) {
            dispatch(HandleGetHRDepartments({ apiroute: "GETALL" }))
        }

        if (HRDepartmentState.error.status) {
            toast({
                variant: "destructive",
                title: t('hr.errorTitle'),
                description: `${HRDepartmentState.error.message}`,
            })
        }

        if (HRDepartmentState.success.status) {
            toast({
                title: <p className="text-xl m-1">{t('hr.successTitle')}</p>,
                description: <div className="flex justify-center items-center gap-2">
                    <img src="/assets/HR-Dashboard/correct.png" alt="" className="w-6" />
                    <p className="font-bold">{HRDepartmentState.success.message}</p>
                </div>,
            })
        }


    }, [HRDepartmentState.fetchData, HRDepartmentState.error, HRDepartmentState.success])


    useEffect(() => {
        dispatch(HandleGetHRDepartments({ apiroute: "GETALL" }))
    }, [])


    if (HRDepartmentState.isLoading) {
        return (
            <Loading />
        )
    }

    return (
        <div className="flex flex-col gap-4 bg-blue-50 min-[250px]:p-1 sm:p-4 rounded-lg h-[100%] overflow-auto">
            <div className="hqb-Dropdown-container flex justify-between items-center">
                <div className="hqb-drop-down-select flex items-center gap-2 min-[250px]:flex-col sm:flex-row">
                    <h1 className="font-bold sm:text-sm lg:text-lg min-[250px]:hidden sm:flex">{t('hr.departmentColon')}</h1>
                    <ComboDropDown DepartmentData={departments} CurrentDepartment={department === ALL_DEPTS ? t('hr.allDepartments') : department} SetCurrentDepartment={setdepartment} AllDepartmentsValue={ALL_DEPTS} />
                </div>
                <div className="hqb-update-delete-department">
                    {department !== ALL_DEPTS ?
                        <CanWrite><DropdownMenu>
                            <DropdownMenuTrigger>
                                <Button className="bg-blue-700 hover:bg-blue-900">
                                    <img src="/assets/HR-Dashboard/settings.png" alt="" className="w-5" />
                                    <span className="min-[250px]:hidden sm:flex">{t('nav.settings')}</span></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="flex flex-col justify-center items-center p-2">
                                {/* <DropdownMenuLabel>Update or Delete The Department</DropdownMenuLabel> */}
                                <div className="hqb-buttons flex flex-col gap-2">
                                    <Button onClick={handleUpdateDepartment} className="bg-blue-700 text-white font-bold text-sm hover:bg-blue-900">
                                        <img src="/assets/HR-Dashboard/update.png" alt="" className="w-5" />
                                        {t('common.update')}
                                    </Button>
                                    <Button onClick={handleDeleteDepartment} className="bg-red-700 text-white font-bold text-sm hover:bg-red-900">
                                        <img src="/assets/HR-Dashboard/delete.png" alt="" className="w-5" />
                                        {t('common.delete')}
                                    </Button>
                                </div>
                            </DropdownMenuContent>
                        </DropdownMenu></CanWrite> : null}
                </div>
            </div>
            <div className={`hqb-department-container min-[250px]:px-1 sm:px-4 rounded-lg flex flex-col gap-4 h-[100%]`}>
                {
                    department === ALL_DEPTS ? <AllDepartments DepartmentData={HRDepartmentState} SetCurrentDepartment={setdepartment} /> :
                        <DepartmentContent CurrentDepartmentData={HRDepartmentState.data ? HRDepartmentState.data.find((item) => item.name == department) : null} />
                }
            </div>
        </div>

    )
}


export const ComboDropDown = ({ DepartmentData, CurrentDepartment, SetCurrentDepartment, AllDepartmentsValue }) => {
    const { t } = useI18n()
    const [open, setOpen] = useState(false)

    return (
        <div className="hqb-departments-container">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild className="border-2 border-blue-500 w-4">
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-auto justify-between"
                    >
                        {CurrentDepartment}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                    <Command>
                        <CommandInput placeholder={t('hr.searchDepartments')} />
                        <CommandList>
                            <CommandEmpty>{t('hr.noDepartmentsFound')}</CommandEmpty>
                            <CommandGroup className="sm:text-sm lg:text-lg">
                                {DepartmentData.map((department) => (
                                    <CommandItem
                                        key={department.value}
                                        value={department.value}
                                        onSelect={(currentValue) => {
                                            SetCurrentDepartment(currentValue === CurrentDepartment ? AllDepartmentsValue : currentValue)
                                            setOpen(false)
                                        }}
                                    >
                                        <Check
                                            className={cn(
                                                "mr-2 h-4 w-4",
                                                CurrentDepartment === department.value ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        {department.label}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    )
}


export const DepartmentContent = ({ CurrentDepartmentData }) => {
    const { t } = useI18n()
    const table_headings_employees = [t('hr.fullName'), t('auth.email'), t('hr.contactNumber'), t('hr.removeEmployee')]
    const table_headings_notice = [t('hr.noticeTitle'), t('hr.noticeAudience'), t('hr.createdBy'), t('common.view')]

    return (
        <>
            <div className="hqb-department-heading-description flex flex-col gap-4 min-[250px]:items-center sm:items-start">
                <h1 className="font-bold min-[250px]:text-xl sm:text-2xl lg:text-4xl">{CurrentDepartmentData.name}</h1>
                <p className="font-bold min-[250px]:text-xs sm:text-sm lg:text-lg min-[250px]:text-center sm:text-start">
                    {CurrentDepartmentData.description}
                </p>
            </div>
            <Tabs defaultValue="account" className="w-full h-[100%]">
                <div className="hqb-tabs-with-button flex justify-between items-center min-[250px]:flex-col-reverse sm:flex-row">
                    <TabsList className="min-[250px]:max-w-[250px] md:max-w-[300px] bg-blue-200 text-blue-700 my-3 min-[250px]:flex min-[250px]:flex-col min-[250px]:py-14 min-[350px]:flex min-[350px]:flex-row min-[350px]:py-6">
                        <TabsTrigger value="account" className="px-4 py-2 font-bold m-2 min-[250px]:text-xs md:text-sm">
                            <span className="text-blue-700">{t('hr.employeesCount', CurrentDepartmentData.employees.length)}</span>
                        </TabsTrigger>
                        <TabsTrigger value="password" className="px-4 py-2 font-bold m-2 min-[250px]:text-xs md:text-sm">
                            <span className="text-blue-700">{t('hr.noticeCount', CurrentDepartmentData.notice.length)}</span>
                        </TabsTrigger>
                    </TabsList>
                    <div className="hqb-edit-employees-dialog-box">
                        <CanWrite><EmployeesIDSDialogBox DepartmentID={CurrentDepartmentData._id} /></CanWrite>
                    </div>
                </div>
                <TabsContent value="account" className={`border-2 border-blue-500 rounded-lg min-[250px]:h-[100%] md:h-[85%] min-[1650px]:h-[90%] overflow-auto p-2`}>
                    <HeadingBar table_layout={"grid-cols-4"} table_headings={table_headings_employees} i18nKeys={['hr.fullName', 'auth.email', 'hr.contactNumber', 'hr.removeEmployee']} />
                    <DepartmentListItems TargetedState={CurrentDepartmentData} />
                </TabsContent>
                <TabsContent value="password" className={`border-2 border-blue-500 rounded-lg min-[250px]:h-[100%] md:h-[85%] min-[1650px]:h-[90%] overflow-auto p-2`}>
                    <HeadingBar table_layout={"grid-cols-4"} table_headings={table_headings_notice} i18nKeys={['hr.noticeTitle', 'hr.noticeAudience', 'hr.createdBy', 'common.view']} />
                </TabsContent>
            </Tabs>
        </>
    )
}


export const AllDepartments = ({ DepartmentData, SetCurrentDepartment }) => {
    const { t } = useI18n()
    return (
        <>
            {DepartmentData.data ? DepartmentData.data.map((department) => <div key={department.name} className="hqb-department-data border-2 border-blue-700 p-4 rounded-lg flex flex-col gap-4">
                <div className="hqb-department-heading-description flex justify-between items-center min-[250px]:items-center sm:items-start">
                    <h1 className="font-bold min-[250px]:text-xl sm:text-2xl lg:text-4xl">{department.name}</h1>
                    <Button className="bg-blue-700 border-2 border-blue-700 text-white font-bold hover:bg-white hover:text-blue-700" onClick={() => SetCurrentDepartment(department.name)}>{t('common.view')}</Button>
                </div>
                <p className="font-bold min-[250px]:text-xs  sm:text-sm lg:text-lg min-[250px]:text-center sm:text-start">
                    {department.description}
                </p>
            </div>) : null}
        </>
    )
}