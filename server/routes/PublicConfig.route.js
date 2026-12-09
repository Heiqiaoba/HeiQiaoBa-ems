// 公开配置路由：只下发可公开的非敏感信息（参考个人博客的 /public-config）。
// 游客账号密码由环境变量配置；未配置时返回 null，前端静默隐藏。
// 注意：这里故意暴露游客账号密码——它们本来就是"公开只读体验账号"，不含任何业务权限。

import express from 'express'
const router = express.Router()

router.get("/public-config", (req, res) => {
    const demoHR = process.env.DEMO_HR_EMAIL && process.env.DEMO_HR_PASSWORD
        ? { email: process.env.DEMO_HR_EMAIL, password: process.env.DEMO_HR_PASSWORD }
        : null
    const demoEmployee = process.env.DEMO_EMPLOYEE_EMAIL && process.env.DEMO_EMPLOYEE_PASSWORD
        ? { email: process.env.DEMO_EMPLOYEE_EMAIL, password: process.env.DEMO_EMPLOYEE_PASSWORD }
        : null
    return res.status(200).json({ success: true, demoHR, demoEmployee })
})

export default router
