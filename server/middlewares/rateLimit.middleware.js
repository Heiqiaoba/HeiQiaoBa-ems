import rateLimit from "express-rate-limit"

// 通用 API 限流：每 IP 每分钟 300 次（防止意外滥用，不影响正常操作）
export const generalLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Too many requests, please try again later / 请求过于频繁，请稍后再试" }
})

// 认证接口严格限流：每 IP 每 15 分钟 20 次（登录/注册/忘记密码），防暴力破解
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Too many auth attempts, please try again in 15 minutes / 认证尝试过于频繁，请 15 分钟后再试" }
})

// 密码重置/忘记密码：每 IP 每 15 分钟 5 次（这类接口发邮件，成本高）
export const passwordResetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Too many reset attempts, please try again in 15 minutes / 重置请求过于频繁，请 15 分钟后再试" }
})
