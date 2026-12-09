import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
// import { AppSidebar } from "@/components/app-sidebar"
import { HRdashboardSidebar } from "../../components/ui/HRsidebar.jsx"
import { Outlet } from "react-router-dom"
import { useNavigate, useLocation } from "react-router-dom"
import { useEffect } from "react"
import { useI18n } from "../../i18n/index.jsx"

export const HRDashbaord = () => {
    const { t } = useI18n()
    const location = useLocation()
    const navigate = useNavigate()
    const pathArray = location.pathname.split("/")


    useEffect(() => {
        const lastSegment = pathArray[pathArray.length - 1]
        // 访问 /HR/dashboard 时 lastSegment 为 "HR"，跳到默认子路由而不是拼接出 /HR/dashboard/HR
        const validChildren = [
            "dashboard-data", "employees", "departments",
            "salaries", "notices", "leaves", "attendances",
            "recruitment", "interviews", "requests", "hr-profiles", "calendar"
        ]
        const target = validChildren.includes(lastSegment) ? lastSegment : "dashboard-data"
        navigate(`/HR/dashboard/${target}`)
    }, [])


    return (
        <div className="hqb-HR-dashboard-container flex min-h-screen w-full overflow-x-hidden">

            <div className="hqb-HRDashboard-sidebar">
                <SidebarProvider>
                    <HRdashboardSidebar />
                    <div className="hqb-sidebar-container min-[250px]:absolute md:relative">
                        <SidebarTrigger aria-label={t('ui.toggleSidebar')} />
                    </div>
                </SidebarProvider>
            </div>
            <div className="hqb-HRdashboard-container min-h-screen w-full min-w-0 flex-1 md:mx-2 flex flex-col">
                <Outlet />
            </div>
        </div>
    )
}