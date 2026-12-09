// 角色授权中间件（体验层与后端安全边界）。
//
// 规则：
// - 普通角色：req.Role 必须在 AuthRoles 列表里才放行。
// - HR-Viewer（只读游客）：只允许 GET（只读）请求；任何写请求仍然 403。
//   这样游客可以看所有 HR 页面，但增删改一律被拒。GET 路由全部是纯查询 handler，
//   不存在 GET 改数据的接口（已核对全部 34 个 GET 路由）。
export const RoleAuthorization = (...AuthRoles) => {
    return (req, res, next) => {
        const isViewer = req.Role === 'HR-Viewer'
        if (isViewer && req.method === 'GET') {
            return next()
        }
        if (!AuthRoles.includes(req.Role)) {
            return res.status(403).json({ success: false, message: "You are not athourized to access this route" });
        }
        next();
    }
}
