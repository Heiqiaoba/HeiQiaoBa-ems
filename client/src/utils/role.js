// 角色判定工具（前端体验层）。
// 真正的安全边界在后端 RoleAuthorization：HR-Viewer 的写请求一律 403；
// 这里只负责隐藏写按钮，避免游客点了报错。

export const HR_ADMIN = 'HR-Admin'
export const HR_VIEWER = 'HR-Viewer'
export const EMPLOYEE = 'Employee'
export const EMPLOYEE_VIEWER = 'Employee-Viewer'

/** 是否只读游客（HR 或员工） */
export const isViewer = (role) => role === HR_VIEWER || role === EMPLOYEE_VIEWER

/** 是否 HR 只读游客 */
export const isHRViewer = (role) => role === HR_VIEWER

/** 是否管理员（可以写） */
export const canWrite = (role) => role === HR_ADMIN || role === EMPLOYEE
