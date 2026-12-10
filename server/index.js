import express from 'express';
import bodyParser from 'body-parser';
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import EmployeeAuthRouter from './routes/EmployeeAuth.route.js'
import HRAuthrouter from './routes/HRAuth.route.js'
import DashboardRouter from './routes/Dashbaord.route.js'
import EmployeeRouter from './routes/Employee.route.js'
import HRRouter from './routes/HR.route.js'
import DepartmentRouter from './routes/Department.route.js'
import SalaryRouter from './routes/Salary.route.js'
import NoticeRouter from "./routes/Notice.route.js"
import LeaveRouter from './routes/Leave.route.js'
import LeaveBalanceRouter from './routes/LeaveBalance.route.js'
import NotificationRouter from './routes/Notification.route.js'
import OrgSettingsRouter from './routes/OrgSettings.route.js'
import AuditLogRouter from './routes/AuditLog.route.js'
import AttendanceRouter from './routes/Attendance.route.js'
import RecruitmentRouter from './routes/Recuritment.route.js'
import ApplicantRouter from './routes/Applicant.route.js'
import InterviewInsightRouter from './routes/InterviewInsights.route.js'
import GenerateRequestRouter from './routes/GenerateRequest.route.js'
import CorporateCalendarRouter from './routes/CorporateCalendar.route.js'
import BalanceRouter from './routes/Balance.route.js'
import PublicConfigRouter from './routes/PublicConfig.route.js'
import { ConnectDB } from './config/connectDB.js';
import cookieParser from 'cookie-parser';
import cors from "cors"


dotenv.config()

// 启动前强校验 JWT_SECRET，避免运行时登录/注册才 500。
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('❌ JWT_SECRET 未设置或长度不足 32 位。')
  console.error('   生成方式: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"')
  process.exit(1)
}

const app = express();
app.use(bodyParser.json())
app.use(cookieParser())


app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5174',
  credentials: true,
}));

// 健康检查：供 start.sh / 监控探活使用。
app.get('/api/v1/health', (req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting']
  res.status(200).json({
    success: true,
    status: 'ok',
    db: states[mongoose.connection.readyState] || 'unknown',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  })
})

app.use("/api/auth/employee", EmployeeAuthRouter)

app.use("/api/auth/HR", HRAuthrouter)

app.use("/api/v1/dashboard", DashboardRouter)

app.use("/api/v1/employee", EmployeeRouter)

app.use("/api/v1/HR", HRRouter)

app.use("/api/v1/department", DepartmentRouter)

app.use("/api/v1/salary", SalaryRouter)

app.use("/api/v1/notice", NoticeRouter)

app.use("/api/v1/leave", LeaveRouter)
app.use("/api/v1/leave-balance", LeaveBalanceRouter)
app.use("/api/v1/notification", NotificationRouter)
app.use("/api/v1/org-settings", OrgSettingsRouter)
app.use("/api/v1/audit-logs", AuditLogRouter)

app.use("/api/v1/attendance", AttendanceRouter)

app.use("/api/v1/recruitment", RecruitmentRouter)

app.use("/api/v1/applicant", ApplicantRouter)

app.use("/api/v1/interview-insights", InterviewInsightRouter)

app.use("/api/v1/generate-request", GenerateRequestRouter)

app.use("/api/v1/corporate-calendar", CorporateCalendarRouter)

app.use("/api/v1/balance", BalanceRouter)

// 公开配置（游客账号展示，无需鉴权）；放在鉴权路由之前无妨，路径独立
app.use("/api/v1", PublicConfigRouter)

// 404 兜底
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Not Found' })
})

// 全局错误处理：不回显原始 error 对象。
app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal Server Error' })
})

const PORT = process.env.PORT || 4000;
app.listen(PORT, async () => {
  await ConnectDB()
  console.log(`Server running on http://localhost:${PORT}`)
})
