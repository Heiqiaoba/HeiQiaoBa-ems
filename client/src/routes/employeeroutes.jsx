import { EmployeeLogin } from "../pages/Employees/emplyoeelogin.jsx"
import { EmployeeDashboard } from "../pages/Employees/employeedashboard.jsx"
import { ProtectedRoutes } from "./protectedroutes.jsx"
import { ForgotPassword } from "../pages/Employees/forgotpassword.jsx"
import { ResetEmailConfirm } from "../pages/Employees/resetemailconfirm.jsx"
import { ResetPassword } from "../pages/Employees/resetpassword.jsx"
import { EntryPage } from "../pages/Employees/EntryPage.jsx"
import { EmployeeVerifyEmail } from "../pages/Employees/verifyemail.jsx"
import { AttendancePage } from "../pages/Employees/AttendancePage.jsx"
import { SalaryPage } from "../pages/Employees/SalaryPage.jsx"
import { NoticePage } from "../pages/Employees/NoticePage.jsx"
import { LeavePage } from "../pages/Employees/LeavePage.jsx"
import { SelfServicePage } from "../pages/Employees/SelfServicePage.jsx"

export const EmployeeRoutes = [
    {
        path: "/",
        element: <EntryPage />
    },
    {
        path: "/auth/employee/login",
        element: <EmployeeLogin />
    },
    {
        path: "/auth/employee/verify-email",
        element: <EmployeeVerifyEmail />
    },
    {
        path: "/auth/employee/employee-dashboard",
        element: <ProtectedRoutes> <EmployeeDashboard /> </ProtectedRoutes>
    },
    {
        path: "/auth/employee/attendance",
        element: <ProtectedRoutes> <AttendancePage /> </ProtectedRoutes>
    },
    {
        path: "/auth/employee/salary",
        element: <ProtectedRoutes> <SalaryPage /> </ProtectedRoutes>
    },
    {
        path: "/auth/employee/notice",
        element: <ProtectedRoutes> <NoticePage /> </ProtectedRoutes>
    },
    {
        path: "/auth/employee/leave",
        element: <ProtectedRoutes> <LeavePage /> </ProtectedRoutes>
    },
    {
        path: "/auth/employee/self-service",
        element: <SelfServicePage />
    },
    {
        path: "/auth/employee/forgot-password",
        element: <ForgotPassword />
    },
    {
        path: "/auth/employee/reset-email-confirmation",
        element: <ResetEmailConfirm />
    },
    {
        path: "/auth/employee/resetpassword/:token",
        element: <ResetPassword /> 
    },
]

