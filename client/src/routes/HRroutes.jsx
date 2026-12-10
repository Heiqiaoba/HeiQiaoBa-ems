import { HRSignupPage } from "../pages/HumanResources/HRSignup"
import { HRLogin } from "../pages/HumanResources/HRlogin"
import { HRDashbaord } from "../pages/HumanResources/HRdashbaord"
import { VerifyEmailPage } from "../pages/HumanResources/verifyemailpage.jsx"
// import { ResetEmailConfirm } from "../pages/Employees/resetemailconfirm.jsx"
import { HRForgotPasswordPage } from "../pages/HumanResources/forgotpassword.jsx"
import { ResetMailConfirmPage } from "../pages/HumanResources/resetmailconfirm.jsx"
import { ResetHRPasswordPage } from "../pages/HumanResources/resetpassword.jsx"
import { ResetHRVerifyEmailPage } from "../pages/HumanResources/resetemail.jsx"
import { HRDashboardPage } from "../pages/HumanResources/Dashboard Childs/dashboardpage.jsx"
import { HRProtectedRoutes } from "./HRprotectedroutes.jsx"
import { HREmployeesPage } from "../pages/HumanResources/Dashboard Childs/employeespage.jsx"
import { HRDepartmentPage } from "../pages/HumanResources/Dashboard Childs/departmentpage.jsx"
import { SalaryPage } from "../pages/HumanResources/Dashboard Childs/SalaryPage.jsx"
import { NoticePage } from "../pages/HumanResources/Dashboard Childs/NoticePage.jsx"
import { LeavePage } from "../pages/HumanResources/Dashboard Childs/LeavePage.jsx"
import { AttendancePage } from "../pages/HumanResources/Dashboard Childs/AttendancePage.jsx"
import { RecruitmentPage } from "../pages/HumanResources/Dashboard Childs/RecruitmentPage.jsx"
import { InterviewPage } from "../pages/HumanResources/Dashboard Childs/InterviewPage.jsx"
import { RequestPage } from "../pages/HumanResources/Dashboard Childs/RequestPage.jsx"
import { HRProfilesPage } from "../pages/HumanResources/Dashboard Childs/HRProfilesPage.jsx"
import { CalendarPage } from "../pages/HumanResources/Dashboard Childs/CalendarPage.jsx"
import { OrgSettingsPage } from "../pages/HumanResources/Dashboard Childs/OrgSettingsPage.jsx"
import { AuditLogPage } from "../pages/HumanResources/Dashboard Childs/AuditLogPage.jsx"
import { BalancePage } from "../pages/HumanResources/Dashboard Childs/BalancePage.jsx"
export const HRRoutes = [
    {
        path: "/auth/HR/signup",
        element: <HRSignupPage />
    },
    {
        path: "/auth/HR/login",
        element: <HRLogin />
    },
    {
        path: "/HR/dashboard",
        element: <HRProtectedRoutes> <HRDashbaord /> </HRProtectedRoutes>,
        children: [
            {
                path: "/HR/dashboard/dashboard-data",
                element: <HRDashboardPage />
            },
            {
                path: "/HR/dashboard/employees",
                element: <HREmployeesPage />
            },
            {
                path: "/HR/dashboard/departments",
                element: <HRDepartmentPage />
            },
            {
                path: "/HR/dashboard/salaries",
                element: <SalaryPage />
            },
            {
                path: "/HR/dashboard/notices",
                element: <NoticePage />
            },
            {
                path: "/HR/dashboard/leaves",
                element: <LeavePage />
            },
            {
                path: "/HR/dashboard/attendances",
                element: <AttendancePage />
            },
            {
                path: "/HR/dashboard/recruitment",
                element: <RecruitmentPage />
            },
            {
                path: "/HR/dashboard/interviews",
                element: <InterviewPage />
            },
            {
                path: "/HR/dashboard/requests",
                element: <RequestPage />
            },
            {
                path: "/HR/dashboard/hr-profiles",
                element: <HRProfilesPage />
            },
            {
                path: "/HR/dashboard/org-settings",
                element: <OrgSettingsPage />,
            },
            {
                path: "/HR/dashboard/audit-logs",
                element: <AuditLogPage />,
            },
            {
                path: "/HR/dashboard/calendar",
                element: <CalendarPage />,
            },
            {
                path: "/HR/dashboard/balances",
                element: <BalancePage />
            }
        ]
    },
    {
        path: "/auth/HR/verify-email",
        element: <VerifyEmailPage />
    },
    {
        path: "/auth/HR/reset-email-validation",
        element: <ResetHRVerifyEmailPage />
    },
    {
        path: "/auth/HR/forgot-password",
        element: <HRForgotPasswordPage />
    },
    {
        path: "/auth/HR/reset-email-confirmation",
        element: <ResetMailConfirmPage />
    },
    {
        path: "/auth/HR/resetpassword/:token",
        element: <ResetHRPasswordPage />
    },
]