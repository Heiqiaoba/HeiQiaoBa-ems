import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { CalendarDays, Wallet, Megaphone, CalendarClock, HandHelping } from "lucide-react"
import { apiService } from "@/redux/apis/APIService"
import { APIsEndPoints } from "@/redux/apis/APIsEndpoints"
import { LogoutButton } from "@/components/common/LogoutButton.jsx"
import { ChangePassword } from "@/components/common/ChangePassword.jsx"
import { LangSwitch } from "@/components/common/LangSwitch.jsx"
import { useI18n } from "../../i18n/index.jsx"
import { LinkCard } from "../../components/common/ui-kit.jsx"

export const EmployeeDashboard = () => {
    const { t } = useI18n()
    const navigate = useNavigate()
    const [name, setName] = useState("")

    const portalLinks = [
        { to: "/auth/employee/attendance", title: t('employee.myAttendance'), description: t('employee.myAttendanceDesc'), icon: CalendarDays, tone: "indigo" },
        { to: "/auth/employee/salary", title: t('employee.mySalary'), description: t('employee.mySalaryDesc'), icon: Wallet, tone: "emerald" },
        { to: "/auth/employee/notice", title: t('employee.notices'), description: t('employee.noticesDesc'), icon: Megaphone, tone: "amber" },
        { to: "/auth/employee/leave", title: t('employee.myLeave'), description: t('employee.myLeaveDesc'), icon: CalendarClock, tone: "violet" },
        { to: "/auth/employee/self-service", title: t('employee.selfService') ?? "Self Service", description: t('employee.selfServiceDesc') ?? "Punch, apply leave and submit requests", icon: HandHelping, tone: "sky" },
    ]

    useEffect(() => {
        let cancelled = false
        const loadProfile = async () => {
            try {
                const response = await apiService.get(APIsEndPoints.PROFILE, { withCredentials: true })
                if (cancelled) return
                const profile = response?.data?.data ?? {}
                setName(`${profile.firstname ?? ""} ${profile.lastname ?? ""}`.trim())
            } catch (error) {
                if (!cancelled && error?.response?.status === 401) navigate("/auth/employee/login")
            }
        }
        loadProfile()
        return () => { cancelled = true }
    }, [navigate])

    return (
        <div className="hqb-app-canvas">
            {/* 顶部栏 */}
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-700 text-sm font-bold text-white">H</span>
                        <span className="text-sm font-bold text-slate-900">HeiQiaoBa EMS</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <LangSwitch />
                        <ChangePassword role="employee" />
                        <LogoutButton role="employee" />
                    </div>
                </div>
            </header>

            <main className="hqb-page">
                <div className="mb-8">
                    <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">{t('employee.portal')}</p>
                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                        {t('employee.welcomeName', name)}
                    </h1>
                    <p className="mt-2 text-slate-500">{t('employee.portalDesc') ?? t('employee.portal')}</p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label={t('employee.portal.access')}>
                    {portalLinks.map(({ to, title, description, icon, tone }) => (
                        <LinkCard key={to} to={to} title={title} description={description} icon={icon} tone={tone} />
                    ))}
                </div>
            </main>
        </div>
    )
}
