import { Router } from "express"
import { VerifyhHRToken, VerifyEmployeeToken } from "../middlewares/Auth.middleware.js"
import { RoleAuthorization } from "../middlewares/RoleAuth.middleware.js"
import { HandleSetLeaveBalance, HandleAllLeaveBalances, HandleMyLeaveBalances, HandleInitLeaveBalances } from "../controllers/LeaveBalance.controller.js"

const router = Router()

// HR 端
router.post("/set", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleSetLeaveBalance)
router.post("/init", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleInitLeaveBalances)
router.get("/all", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleAllLeaveBalances)

// 员工端：查自己当年额度
router.get("/my", VerifyEmployeeToken, HandleMyLeaveBalances)

export default router
