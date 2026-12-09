import { KeyDetailBoxContentWrapper } from "../../../components/common/Dashboard/contentwrappers.jsx"
import { SalaryChart } from "../../../components/common/Dashboard/salarychart.jsx"
import { DataTable } from "../../../components/common/Dashboard/datatable.jsx"
import { useEffect } from "react"
import { HandleGetDashboard } from "../../../redux/Thunks/DashboardThunk.js"
import { useDispatch, useSelector } from "react-redux"
import { Loading } from "../../../components/common/loading.jsx"
import { useI18n } from "../../../i18n/index.jsx"
export const HRDashboardPage = () => {
    const { t } = useI18n()
    const DashboardState = useSelector((state) => state.dashboardreducer)
    const dispatch = useDispatch()
    const DataArray = [
        {
            image: "/assets/HR-Dashboard/employee-2.png",
            dataKey: "employees",
            dataname: t('hr.stat.employees'),
            path: "/HR/dashboard/employees"
        },
        {
            image: "/assets/HR-Dashboard/department.png",
            dataKey: "departments",
            dataname: t('hr.stat.departments'),
            path: "/HR/dashboard/departments",
        },
        {
            image: "/assets/HR-Dashboard/leave.png",
            dataKey: "leaves",
            dataname: t('hr.stat.leaves'),
            path: "/HR/dashboard/leaves"
        },
        {
            image: "/assets/HR-Dashboard/request.png",
            dataKey: "requestes",
            dataname: t('hr.stat.requests'),
            path: "/HR/dashboard/requests"
        }
    ]

    useEffect(() => {
        dispatch(HandleGetDashboard({ apiroute: "GETDATA" }))
    },[])

    if (DashboardState.isLoading) { 
        return (
            <Loading />
        )
    }


    return (
        <>
            <KeyDetailBoxContentWrapper imagedataarray={DataArray} data={DashboardState.data} />
            <div className="hqb-salary-notices-container h-3/4 grid min-[250px]:grid-cols-1 lg:grid-cols-2 min-[250px]:gap-3 xl:gap-3">
                <SalaryChart balancedata={DashboardState.data} />
                <DataTable noticedata={DashboardState.data} />
            </div>
        </>
    )
}