import { Router } from "express"
import { VerifyhHRToken } from "../middlewares/Auth.middleware.js"
import { RoleAuthorization } from "../middlewares/RoleAuth.middleware.js"
import { HandleGetOrgSettings, HandleUpdateWorkdays, HandleAddHoliday, HandleDeleteHoliday } from "../controllers/OrgSettings.controller.js"

const router = Router()

router.get("/", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleGetOrgSettings)
router.patch("/workdays", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleUpdateWorkdays)
router.post("/holidays", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleAddHoliday)
router.delete("/holidays/:date", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleDeleteHoliday)

export default router
