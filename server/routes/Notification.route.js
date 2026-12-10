import { Router } from "express"
import { VerifyEmployeeToken } from "../middlewares/Auth.middleware.js"
import { HandleMyNotifications, HandleMarkRead, HandleMarkAllRead } from "../controllers/Notification.controller.js"

const router = Router()

router.get("/my", VerifyEmployeeToken, HandleMyNotifications)
router.post("/read", VerifyEmployeeToken, HandleMarkRead)
router.post("/read-all", VerifyEmployeeToken, HandleMarkAllRead)

export default router
