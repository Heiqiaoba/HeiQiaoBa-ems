import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { NavLink } from "react-router-dom"
import {
    LayoutDashboard, Users, Building2, Wallet, Megaphone,
    CalendarCheck, CalendarDays, BriefcaseBusiness, UserSearch,
    ClipboardList, ContactRound, CalendarRange, PiggyBank, Settings, ScrollText,
} from "lucide-react"
import { LogoutButton } from "../common/LogoutButton.jsx"
import { ChangePassword } from "../common/ChangePassword.jsx"
import { LangSwitch } from "../common/LangSwitch.jsx"
import { useI18n } from "../../i18n/index.jsx"

const navItems = [
    { to: "/HR/dashboard/dashboard-data", key: "nav.dashboard", icon: LayoutDashboard },
    { to: "/HR/dashboard/employees", key: "nav.employees", icon: Users },
    { to: "/HR/dashboard/departments", key: "nav.departments", icon: Building2 },
    { to: "/HR/dashboard/salaries", key: "nav.salaries", icon: Wallet },
    { to: "/HR/dashboard/notices", key: "hr.issueNotices", icon: Megaphone },
    { to: "/HR/dashboard/leaves", key: "nav.leaves", icon: CalendarCheck },
    { to: "/HR/dashboard/attendances", key: "nav.attendance", icon: CalendarDays },
    { to: "/HR/dashboard/recruitment", key: "nav.recruitment", icon: BriefcaseBusiness },
    { to: "/HR/dashboard/interviews", key: "nav.interviews", icon: UserSearch },
    { to: "/HR/dashboard/requests", key: "nav.requests", icon: ClipboardList },
    { to: "/HR/dashboard/hr-profiles", key: "nav.hrProfiles", icon: ContactRound },
    { to: "/HR/dashboard/calendar", key: "nav.calendar", icon: CalendarRange },
    { to: "/HR/dashboard/org-settings", key: "nav.orgSettings", icon: Settings },
    { to: "/HR/dashboard/audit-logs", key: "nav.auditLog", icon: ScrollText },
    { to: "/HR/dashboard/balances", key: "nav.balances", icon: PiggyBank },
]

export function HRdashboardSidebar() {
    const { t } = useI18n()
    return (
        <Sidebar className="border-r border-slate-200 bg-white">
            {/* 品牌区 */}
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 text-lg font-bold text-white shadow-sm">H</span>
                <div className="leading-tight">
                    <p className="text-sm font-bold text-slate-900">HeiQiaoBa</p>
                    <p className="text-[11px] font-medium text-indigo-600">EMS · 管理后台</p>
                </div>
            </div>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupContent>
                        <SidebarMenu className="gap-1 p-3">
                            {navItems.map(({ to, key, icon: Icon }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                            isActive
                                                ? "bg-indigo-50 text-indigo-700"
                                                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <SidebarMenuItem className="flex w-full items-center gap-3">
                                            <Icon size={18} strokeWidth={isActive ? 2.4 : 2} className={isActive ? "text-indigo-600" : "text-slate-400"} />
                                            <span>{t(key)}</span>
                                        </SidebarMenuItem>
                                    )}
                                </NavLink>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            {/* 底部：语言 / 改密 / 登出 */}
            <div className="mt-auto border-t border-slate-100 p-3">
                <div className="flex flex-col gap-1">
                    <ChangePassword role="HR" />
                    <LogoutButton role="HR" />
                </div>
                <div className="mt-2 flex justify-center">
                    <LangSwitch />
                </div>
            </div>
        </Sidebar>
    )
}
