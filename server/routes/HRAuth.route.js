import express from 'express'
import { HandleHRSignup, HandleHRVerifyEmail, HandleHRResetverifyEmail, HandleHRLogin, HandleHRCheck, HandleHRLogout, HandleHRForgotPassword, HandleHRResetPassword, HandleHRcheckVerifyEmail, HandleHRChangePassword } from '../controllers/HRAuth.controller.js'
import { VerifyhHRToken, VerifyHRVerificationToken } from '../middlewares/Auth.middleware.js'
import { RoleAuthorization } from '../middlewares/RoleAuth.middleware.js'
import { authLimiter, passwordResetLimiter } from "../middlewares/rateLimit.middleware.js"

const router = express.Router()

router.post("/signup", authLimiter, HandleHRSignup)

router.post("/verify-email", VerifyhHRToken, HandleHRVerifyEmail)

router.post("/resend-verify-email", VerifyHRVerificationToken, HandleHRResetverifyEmail)

router.post("/login", authLimiter, HandleHRLogin)

router.get("/check-login", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleHRCheck)

router.get("/check-verify-email", VerifyHRVerificationToken, HandleHRcheckVerifyEmail)

router.post("/logout", HandleHRLogout)

// 修改密码需登录；成功后 tokenVersion +1，其它会话失效
router.post("/change-password", VerifyhHRToken, HandleHRChangePassword)

// 忘记密码必须公开：未登录用户无法携带 token。
router.post("/forgot-password", passwordResetLimiter, HandleHRForgotPassword)

router.post("/reset-password/:token", passwordResetLimiter, HandleHRResetPassword)


export default router
