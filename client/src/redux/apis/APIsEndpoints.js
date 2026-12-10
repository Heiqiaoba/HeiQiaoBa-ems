export const APIsEndPoints = {
    LOGIN: "/api/auth/employee/login",
    CHECKELOGIN: "/api/auth/employee/check-login",
    VERIFY_EMAIL: "/api/auth/employee/verify-email",
    CHECK_VERIFY_EMAIL: "/api/auth/employee/check-verify-email",
    RESEND_VERIFY_EMAIL: "/api/auth/employee/resend-verify-email",
    FORGOT_PASSWORD: "/api/auth/employee/forgot-password",
    RESET_PASSWORD: (token) => `/api/auth/employee/reset-password/${token}`,
    LOGOUT: "/api/auth/employee/logout",
    CHANGE_PASSWORD: "/api/auth/employee/change-password",
    UPDATE: "/api/v1/employee/update-employee",
    PROFILE: "/api/v1/employee/by-employee"
}

export const HREndPoints = {
    SIGNUP: "/api/auth/HR/signup",
    CHECKLOGIN: "/api/auth/HR/check-login",
    LOGIN: "/api/auth/HR/login",
    VERIFY_EMAIL: "/api/auth/HR/verify-email",
    CHECK_VERIFY_EMAIL: "/api/auth/HR/check-verify-email",
    RESEND_VERIFY_EMAIL: "/api/auth/HR/resend-verify-email",
    FORGOT_PASSWORD: "/api/auth/HR/forgot-password",
    RESET_PASSWORD: (token) => `/api/auth/HR/reset-password/${token}`,
    LOGOUT: "/api/auth/HR/logout",
    CHANGE_PASSWORD: "/api/auth/HR/change-password"
}

export const DashboardEndPoints = {
    GETDATA: "/api/v1/dashboard/HR-dashboard"
}

export const HREmployeesPageEndPoints = {
    GETALL: "/api/v1/employee/all",
    ADDEMPLOYEE: "/api/auth/employee/signup",
    GETONE: (EMID) => `/api/v1/employee/by-HR/${EMID}`,
    UPDATE: "/api/v1/employee/HR-update-employee",
    DELETE: (EMID) => `/api/v1/employee/delete-employee/${EMID}`
}

export const HRDepartmentPageEndPoints = {
    GETALL: "/api/v1/department/all",
    CREATE: "/api/v1/department/create-department",
    UPDATE: "/api/v1/department/update-department",
    DELETE: "/api/v1/department/delete-department"
}

export const EmployeesIDsEndPoints = {
    GETALL: "/api/v1/employee/all-employees-ids",
}

// 员工端只读数据（来自 by-employee 的关联字段）与 HR 各管理页接口
export const EmployeePortalEndPoints = {
    PROFILE: "/api/v1/employee/by-employee",
    SELF_LEAVE: "/api/v1/employee/self/leave",
    SELF_REQUEST: "/api/v1/employee/self/request",
    SELF_LEAVE_DELETE: (id) => `/api/v1/employee/self/leave/${id}`,
    SELF_REQUEST_DELETE: (id) => `/api/v1/employee/self/request/${id}`,
    UPDATE: "/api/v1/employee/update-employee"
}

export const HRSalaryEndPoints = {
    GETALL: "/api/v1/salary/all",
    CREATE: "/api/v1/salary/create-salary",
    UPDATE: "/api/v1/salary/update-salary",
    DELETE: (id) => `/api/v1/salary/delete-salary/${id}`
}

export const HRNoticeEndPoints = {
    GETALL: "/api/v1/notice/all",
    CREATE: "/api/v1/notice/create-notice",
    UPDATE: "/api/v1/notice/update-notice",
    DELETE: (id) => `/api/v1/notice/delete-notice/${id}`
}

export const HRLeaveEndPoints = {
    GETALL: "/api/v1/leave/all",
    CREATE: "/api/v1/leave/create-leave",
    HR_UPDATE: "/api/v1/leave/HR-update-leave",
    DELETE: (id) => `/api/v1/leave/delete-leave/${id}`
}

export const HRAttendanceEndPoints = {
    GETALL: "/api/v1/attendance/all",
    INITIALIZE: "/api/v1/attendance/initialize",
    UPDATE: "/api/v1/attendance/update-attendance",
    DELETE: (id) => `/api/v1/attendance/delete-attendance/${id}`
}

export const HRRecruitmentEndPoints = {
    GETALL: "/api/v1/recruitment/all",
    CREATE: "/api/v1/recruitment/create-recruitment",
    UPDATE: "/api/v1/recruitment/update-recruitment",
    DELETE: (id) => `/api/v1/recruitment/delete-recruitment/${id}`
}

export const HRApplicantEndPoints = {
    GETALL: "/api/v1/applicant/all",
    CREATE: "/api/v1/applicant/create-applicant",
    UPDATE: "/api/v1/applicant/update-applicant",
    DELETE: (id) => `/api/v1/applicant/delete-applicant/${id}`
}

export const HRInterviewEndPoints = {
    GETALL: "/api/v1/interview-insights/all",
    CREATE: "/api/v1/interview-insights/create-interview",
    UPDATE: "/api/v1/interview-insights/update-interview",
    DELETE: (id) => `/api/v1/interview-insights/delete-interview/${id}`
}

export const HRRequestEndPoints = {
    GETALL: "/api/v1/generate-request/all",
    CREATE: "/api/v1/generate-request/create-request",
    UPDATE_CONTENT: "/api/v1/generate-request/update-request-content",
    HR_UPDATE: "/api/v1/generate-request/update-request-status",
    DELETE: (id) => `/api/v1/generate-request/delete-request/${id}`
}

export const HRBalanceEndPoints = {
    GETALL: "/api/v1/balance/all",
    CREATE: "/api/v1/balance/add-balance",
    UPDATE: "/api/v1/balance/update-balance",
    DELETE: (id) => `/api/v1/balance/delete-balance/${id}`
}

export const HRLeaveBalanceEndPoints = {
    GETALL: "/api/v1/leave-balance/all",
    SET: "/api/v1/leave-balance/set",
    INIT: "/api/v1/leave-balance/init"
}

export const EmployeeLeaveBalanceEndPoints = {
    MY: "/api/v1/leave-balance/my"
}

export const HRCalendarEndPoints = {
    GETALL: "/api/v1/corporate-calendar/all",
    CREATE: "/api/v1/corporate-calendar/create-event",
    UPDATE: "/api/v1/corporate-calendar/update-event",
    DELETE: (id) => `/api/v1/corporate-calendar/delete-event/${id}`
}

export const HRHRProfilesEndPoints = {
    GETALL: "/api/v1/HR/all",
    CREATE: "/api/v1/HR/create-HR",
    UPDATE: "/api/v1/HR/update-HR",
    DELETE: (id) => `/api/v1/HR/delete-HR/${id}`
}
