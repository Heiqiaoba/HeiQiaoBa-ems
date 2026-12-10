import { Router } from "express"
import { VerifyhHRToken } from "../middlewares/Auth.middleware.js"
import { RoleAuthorization } from "../middlewares/RoleAuth.middleware.js"
import { HandleGetAuditLogs } from "../controllers/AuditLog.controller.js"

const router = Router()

router.get("/", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleGetAuditLogs)

export default router
