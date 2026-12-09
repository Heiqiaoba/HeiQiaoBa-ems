import express from "express"
import { HandleAllEmployees, HandleEmployeeUpdate, HandleEmployeeDelete, HandleEmployeeByHR, HandleEmployeeByEmployee, HandleAllEmployeesIDS, HandleHREmployeeUpdate } from "../controllers/Employee.controller.js"
import { VerifyEmployeeToken, VerifyhHRToken } from "../middlewares/Auth.middleware.js"
import { RoleAuthorization } from "../middlewares/RoleAuth.middleware.js"

const router = express.Router()

router.get("/all", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleAllEmployees)
router.get("/all-employees-ids", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleAllEmployeesIDS)
router.patch("/update-employee", VerifyEmployeeToken, HandleEmployeeUpdate)
router.patch("/HR-update-employee", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleHREmployeeUpdate)
router.delete("/delete-employee/:employeeId", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleEmployeeDelete)
router.get("/by-HR/:employeeId", VerifyhHRToken, RoleAuthorization("HR-Admin"), HandleEmployeeByHR)
router.get("/by-employee", VerifyEmployeeToken, HandleEmployeeByEmployee)

export default router
