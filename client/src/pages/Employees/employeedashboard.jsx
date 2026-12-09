import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
    CalendarDays,
    Wallet,
    Megaphone,
    CalendarClock,
} from "lucide-react"
import { apiService } from "@/redux/apis/APIService"
import { APIsEndPoints } from "@/redux/apis/APIsEndpoints"
import { LogoutButton } from "@/components/common/LogoutButton.jsx"
import { ChangePassword } from "@/components/common/ChangePassword.jsx"
import { useI18n } from "../../i18n/index.jsx"

export const EmployeeDashboard = () => {
    const { t } = useI18n()
    const navigate = useNavigate()
    const [name, setName] = useState("")

    const portalLinks = [
        {
            to: "/auth/employee/attendance",
            title: t('employee.myAttendance'),
            description: t('employee.myAttendanceDesc'),
            icon: CalendarDays,
            accent: "text-blue-600 bg-blue-50",
        },
        {
            to: "/auth/employee/salary",
            title: t('employee.mySalary'),
            description: t('employee.mySalaryDesc'),
            icon: Wallet,
            accent: "text-emerald-600 bg-emerald-50",
        },
        {
            to: "/auth/employee/notice",
            title: t('employee.notices'),
            description: t('employee.noticesDesc'),
            icon: Megaphone,
            accent: "text-amber-600 bg-amber-50",
        },
        {
            to: "/auth/employee/leave",
            title: t('employee.myLeave'),
            description: t('employee.myLeaveDesc'),
            icon: CalendarClock,
            accent: "text-purple-600 bg-purple-50",
        },
    ]

    useEffect(() => {
        let cancelled = false

        const loadProfile = async () => {
            try {
                const response = await apiService.get(APIsEndPoints.PROFILE, {
                    withCredentials: true,
                })
                if (cancelled) return

                const profile = response?.data?.data ?? {}
                const fullName = `${profile.firstname ?? ""} ${profile.lastname ?? ""}`.trim()
                setName(fullName)
            } catch (error) {
                if (cancelled) return
                if (error?.response?.status === 401) {
                    navigate("/auth/employee/login")
                }
                // 用户名加载失败不阻断仪表盘导航
            }
        }

        loadProfile()
        return () => {
            cancelled = true
        }
    }, [navigate])

    return (
        <div className="hqb-employee-dashboard min-h-screen bg-slate-50 px-4 py-10 sm:px-8">
            <div className="hqb-employee-dashboard-container mx-auto max-w-5xl space-y-8">
                <header className="hqb-employee-dashboard-welcome">
                    <p className="hqb-employee-dashboard-brand text-sm font-semibold uppercase tracking-wide text-blue-600">
                        HeiQiaoBa EMS
                    </p>
                    <h1 className="hqb-employee-dashboard-title mt-2 text-3xl font-bold text-gray-800">
                        {t('employee.welcomeName', name)}
                    </h1>
                    <p className="hqb-employee-dashboard-description mt-2 text-gray-500">
                        {t('employee.portal')}
                    </p>
                </header>

                <section
                    className="hqb-employee-dashboard-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
                    aria-label={t('employee.portal.access')}
                >
                    {portalLinks.map(({ to, title, description, icon: Icon, accent }) => (
                        <Link
                            key={to}
                            to={to}
                            className="hqb-employee-dashboard-card group rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                        >
                            <span
                                className={`hqb-employee-dashboard-card-icon mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg ${accent}`}
                            >
                                <Icon className="h-6 w-6" aria-hidden="true" />
                            </span>
                            <h2 className="hqb-employee-dashboard-card-title text-lg font-semibold text-gray-800 group-hover:text-blue-600">
                                {title}
                            </h2>
                            <p className="hqb-employee-dashboard-card-description mt-1 text-sm text-gray-500">
                                {description}
                            </p>
                        </Link>
                    ))}
                </section>

                <footer className="hqb-employee-dashboard-footer flex justify-center gap-4 pt-4">
                    <div className="w-40">
                        <ChangePassword role="employee" />
                        <LogoutButton role="employee" />
                    </div>
                </footer>
            </div>
        </div>
    )
}
