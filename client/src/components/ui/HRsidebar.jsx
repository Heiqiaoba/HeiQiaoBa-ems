import {
    Sidebar,
    SidebarContent,
      SidebarGroup,
      SidebarGroupContent,
      SidebarMenu,
    SidebarMenuItem,
} from "@/components/ui/sidebar"

import { NavLink } from "react-router-dom"
import { LogoutButton } from "../common/LogoutButton.jsx"
import { ChangePassword } from "../common/ChangePassword.jsx"
import { LangSwitch } from "../common/LangSwitch.jsx"
import { useI18n } from "../../i18n/index.jsx"

export function HRdashboardSidebar() {
    const { t } = useI18n()
    return (
        <Sidebar>
            <SidebarContent>
                <SidebarGroup>
                    {/* <SidebarGroupLabel>HR-Dashboard EMS</SidebarGroupLabel> */}
                    <SidebarGroupContent>

                        <SidebarMenu className="gap-3 p-2">


                            <NavLink to={"/HR/dashboard/dashboard-data"} className={({ isActive }) => { return isActive ? "bg-blue-200 rounded-lg" : "" }}>

                                <SidebarMenuItem className="flex gap-4 hover:bg-blue-200 rounded-lg">
                                    <img src="/assets/HR-Dashboard/dashboard.png" alt="" className="w-7 ms-2 my-1" />
                                    <button className="text-[16px]">{t('nav.dashboard')}</button>
                                </SidebarMenuItem>

                            </NavLink>


                            <NavLink to={"/HR/dashboard/employees"} className={({ isActive }) => { return isActive ? "bg-blue-200 rounded-lg" : "" }}>

                                <SidebarMenuItem className="flex gap-4 hover:bg-blue-200 rounded-lg">
                                    <img src="/assets/HR-Dashboard/employee-2.png" alt="" className="w-7 ms-2 my-1" />
                                    <button className="text-[16px]">{t('nav.employees')}</button>
                                </SidebarMenuItem>

                            </NavLink>



                            <NavLink to={"/HR/dashboard/departments"} className={({ isActive }) => { return isActive ? "bg-blue-200 rounded-lg" : "" }}>

                                <SidebarMenuItem className="flex gap-4 hover:bg-blue-200 rounded-lg">

                                    <img src="/assets/HR-Dashboard/department.png" alt="" className="w-7 ms-2 my-1" />
                                    <button className="text-[16px]">{t('nav.departments')}</button>

                                </SidebarMenuItem>

                            </NavLink>

                            <NavLink to={"/HR/dashboard/salaries"} className={({ isActive }) => { return isActive ? "bg-blue-200 rounded-lg" : "" }}>

                                <SidebarMenuItem className="flex gap-4 hover:bg-blue-200 rounded-lg">
                                    <img src="/assets/HR-Dashboard/Salary.png" alt="" className="w-7 ms-2 my-1" />
                                    <button className="text-[16px]">{t('nav.salaries')}</button>
                                </SidebarMenuItem>

                            </NavLink>

                            <NavLink to={"/HR/dashboard/notices"} className={({ isActive }) => { return isActive ? "bg-blue-200 rounded-lg" : "" }}>

                                <SidebarMenuItem className="flex gap-4 hover:bg-blue-200 rounded-lg">
                                    <img src="/assets/HR-Dashboard/notice.png" alt="" className="w-7 ms-2 my-1" />
                                    <button className="text-[16px]">{t('hr.issueNotices')}</button>
                                </SidebarMenuItem>

                            </NavLink>

                            <NavLink to={"/HR/dashboard/leaves"} className={({ isActive }) => { return isActive ? "bg-blue-200 rounded-lg" : "" }}>

                                <SidebarMenuItem className="flex gap-4 hover:bg-blue-200 rounded-lg">
                                    <img src="/assets/HR-Dashboard/leave.png" alt="" className="w-7 ms-2 my-1" />
                                    <button className="text-[16px]">{t('nav.leaves')}</button>
                                </SidebarMenuItem>

                            </NavLink>

                            <NavLink to={"/HR/dashboard/attendances"} className={({ isActive }) => { return isActive ? "bg-blue-200 rounded-lg" : "" }}>

                                <SidebarMenuItem className="flex gap-4 hover:bg-blue-200 rounded-lg">
                                    <img src="/assets/HR-Dashboard/attendance.png" alt="" className="w-7 ms-2 my-1" />
                                    <button className="text-[16px]">{t('nav.attendance')}</button>
                                </SidebarMenuItem>

                            </NavLink>

                            <NavLink to={"/HR/dashboard/recruitment"} className={({ isActive }) => { return isActive ? "bg-blue-200 rounded-lg" : "" }}>

                                <SidebarMenuItem className="flex gap-4 hover:bg-blue-200 rounded-lg">
                                    <img src="/assets/HR-Dashboard/recruitment.png" alt="" className="w-7 ms-2 my-1" />
                                    <button className="text-[16px]">{t('nav.recruitment')}</button>
                                </SidebarMenuItem>

                            </NavLink>

                            <NavLink to={"/HR/dashboard/interviews"} className={({ isActive }) => { return isActive ? "bg-blue-200 rounded-lg" : "" }}>

                                <SidebarMenuItem className="flex gap-4 hover:bg-blue-200 rounded-lg">
                                    <img src="/assets/HR-Dashboard/interview-insights.png" alt="" className="w-7 ms-2 my-1" />
                                    <button className="text-[16px]">{t('nav.interviews')}</button>
                                </SidebarMenuItem>

                            </NavLink>

                            <NavLink to={"/HR/dashboard/requests"} className={({ isActive }) => { return isActive ? "bg-blue-200 rounded-lg" : "" }}>

                                <SidebarMenuItem className="flex gap-4 hover:bg-blue-200 rounded-lg">
                                    <img src="/assets/HR-Dashboard/request.png" alt="" className="w-7 ms-2 my-1" />
                                    <button className="text-[16px]">{t('nav.requests')}</button>
                                </SidebarMenuItem>

                            </NavLink>

                            <NavLink to={"/HR/dashboard/hr-profiles"} className={({ isActive }) => { return isActive ? "bg-blue-200 rounded-lg" : "" }}>

                                <SidebarMenuItem className="flex gap-4 hover:bg-blue-200 rounded-lg">
                                    <img src="/assets/HR-Dashboard/HR-profiles.png" alt="" className="w-7 ms-2 my-1" />
                                    <button className="text-[16px]">{t('nav.hrProfiles')}</button>
                                </SidebarMenuItem>

                            </NavLink>

                            <SidebarMenuItem className="my-1">
                                <ChangePassword role="HR" />
                                <LogoutButton role="HR" />
                            </SidebarMenuItem>
                            <SidebarMenuItem className="my-1 flex justify-center">
                                <LangSwitch />
                            </SidebarMenuItem>

                        </SidebarMenu>

                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    )

}
