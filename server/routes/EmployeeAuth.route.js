import express from 'express'
import { HandleEmplyoeeSignup, HandleEmplyoeeVerifyEmail, HandleEmplyoeeLogout, HandleEmplyoeeLogin, HandleEmplyoeeForgotPassword, HandleEmplyoeeSetPassword, HandleResetEmplyoeeVerifyEmail, HandleEmployeeCheck, HandleEmployeeCheckVerifyEmail, HandleEmployeeChangePassword } from '../controllers/EmplyoeeAuth.controller.js'
import { VerifyEmployeeToken, VerifyEmployeeVerificationToken } from '../middlewares/Auth.middleware.js'
import { VerifyhHRToken } from '../middlewares/Auth.middleware.js'
import { RoleAuthorization } from '../middlewares/RoleAuth.middleware.js'
import { authLimiter, passwordResetLimiter } from "../middlewares/rateLimit.middleware.js"

const router = express.Router()

router.post("/signup", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleEmplyoeeSignup)

router.post("/verify-email", VerifyEmployeeVerificationToken, HandleEmplyoeeVerifyEmail)

router.post("/resend-verify-email", VerifyEmployeeVerificationToken, HandleResetEmplyoeeVerifyEmail)

router.post("/login", authLimiter, HandleEmplyoeeLogin)

router.get("/check-login", VerifyEmployeeToken, HandleEmployeeCheck)

router.post("/logout", HandleEmplyoeeLogout)

// 修改密码需登录；成功后 tokenVersion +1，其它会话失效
router.post("/change-password", VerifyEmployeeToken, HandleEmployeeChangePassword)

// 忘记密码必须公开：未登录用户无法携带 token。
router.post("/forgot-password", passwordResetLimiter, HandleEmplyoeeForgotPassword)

router.post("/reset-password/:token", HandleEmplyoeeSetPassword)

router.get("/check-verify-email", VerifyEmployeeVerificationToken, HandleEmployeeCheckVerifyEmail) 


export default router
