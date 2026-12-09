import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { HandleGetHREmployees } from "../../../redux/Thunks/HREmployeesThunk.js"
import { Loading } from "../../../components/common/loading.jsx"
import { AddEmployeesDialogBox } from "../../../components/common/Dashboard/dialogboxes.jsx"
import { useI18n } from "../../../i18n/index.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { PageHeader } from "../../../components/common/ui-kit.jsx"
import { GenericTable } from "../../../components/common/Dashboard/GenericTable.jsx"
import { EmployeeDetailsDialogBox, DeleteEmployeeDialogBox } from "../../../components/common/Dashboard/dialogboxes.jsx"

export const HREmployeesPage = () => {
    const { t } = useI18n()
    const dispatch = useDispatch()
    const HREmployeesState = useSelector((state) => state.HREmployeesPageReducer)
    const role = useSelector((state) => state.HRReducer?.role)

    useEffect(() => {
        if (HREmployeesState.fetchData) dispatch(HandleGetHREmployees({ apiroute: "GETALL" }))
    }, [HREmployeesState.fetchData])

    useEffect(() => {
        dispatch(HandleGetHREmployees({ apiroute: "GETALL" }))
    }, [])

    if (HREmployeesState.isLoading) return <Loading />

    const columns = [
        {
            key: "name",
            label: t('hr.fullName'),
            render: (row) => <span className="font-medium text-slate-900">{`${row?.firstname ?? ""} ${row?.lastname ?? ""}`.trim() || "-"}</span>,
        },
        { key: "email", label: t('auth.email') },
        {
            key: "department",
            label: t('common.department'),
            render: (row) => row?.department?.name ?? t('hr.notSpecified'),
        },
        { key: "contactnumber", label: t('hr.contactNumber') },
        {
            key: "actions",
            label: t('hr.modifyEmployee'),
            render: (row) => (
                <div className="flex items-center gap-1">
                    <EmployeeDetailsDialogBox EmployeeID={row._id} />
                    {role !== "HR-Viewer" && <DeleteEmployeeDialogBox EmployeeID={row._id} />}
                </div>
            ),
        },
    ]

    return (
        <div className="hqb-page">
            <PageHeader
                title={t('nav.employees')}
                actions={<CanWrite><AddEmployeesDialogBox /></CanWrite>}
            />
            <GenericTable columns={columns} rows={HREmployeesState.data} />
        </div>
    )
}
