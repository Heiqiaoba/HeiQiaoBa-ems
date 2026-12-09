// 一次性 mock 数据脚本：为 HR 与员工端各板块生成可展示的演示数据。
// 用法：cd server && node scripts/seed-mock.js
// 幂等：仅当对应集合为空时写入；重复执行不会重复生成。

import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { Employee } from '../models/Employee.model.js'
import { Department } from '../models/Department.model.js'
import { Salary } from '../models/Salary.model.js'
import { Notice } from '../models/Notice.model.js'
import { Leave } from '../models/Leave.model.js'
import { Attendance } from '../models/Attendance.model.js'
import { Recruitment } from '../models/Recruitment.model.js'
import { Applicant } from '../models/Applicant.model.js'
import { Interviewinsight } from '../models/InterviewInsights.model.js'
import { GenerateRequest } from '../models/GenerateRequest.model.js'
import { CorporateCalendar } from '../models/CorporateCalendar.model.js'
import { Balance } from '../models/Balance.model.js'
import { Organization } from '../models/Organization.model.js'
import { HumanResources } from '../models/HR.model.js'

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/heiqiaoba_ems'
await mongoose.connect(uri)
console.log('Connected to MongoDB')

const org = await Organization.findOne({ name: 'HeiQiaoBa' })
const hr = await HumanResources.findOne({ role: 'HR-Admin' })
if (!org || !hr) {
  console.error('请先创建 HR 管理员（组织 HeiQiaoBa）。')
  process.exit(1)
}
const ORG = org._id
const HR = hr._id

if (await Employee.countDocuments({ organizationID: ORG }) > 0) {
  console.log('检测到已有员工数据，跳过 seed（避免重复）。如需重建请先清空集合。')
  await mongoose.disconnect()
  process.exit(0)
}

const hashed = await bcrypt.hash('Employee@123', 10)
const now = new Date()

// ---------- 部门 ----------
const deptDefs = [
  { name: '技术部', description: '负责产品研发与系统维护' },
  { name: '市场部', description: '负责品牌推广与市场拓展' },
  { name: '人事部', description: '负责招聘、考勤与员工关系' },
  { name: '财务部', description: '负责薪资核算与财务管理' },
]
const departments = []
for (const d of deptDefs) {
  departments.push(await Department.create({ ...d, employees: [], HumanResources: [HR], notice: [], organizationID: ORG }))
}
console.log(`创建 ${departments.length} 个部门`)

// ---------- 员工 ----------
const empDefs = [
  ['张伟', '技术部', 'zhangsan'],
  ['李娜', '技术部', 'lina'],
  ['王强', '技术部', 'wangqiang'],
  ['刘敏', '市场部', 'liumin'],
  ['陈静', '市场部', 'chenjing'],
  ['赵磊', '人事部', 'zhaolei'],
  ['孙丽', '财务部', 'sunli'],
  ['周杰', '技术部', 'zhoujie'],
]
const employees = []
for (const [name, deptName, account] of empDefs) {
  const dept = departments.find(d => d.name === deptName)
  const emp = await Employee.create({
    firstname: name[0],
    lastname: name.slice(1),
    email: `${account}@heiqiaoba.com`,
    password: hashed,
    contactnumber: `1380000${String(1000 + employees.length)}`,
    role: 'Employee',
    isverified: true,
    tokenVersion: 0,
    department: dept._id,
    organizationID: ORG,
    // attendance 是单个 ObjectId（稍后赋值），其余为数组
    notice: [], salary: [], leaverequest: [], generaterequest: [],
  })
  dept.employees.push(emp._id)
  employees.push(emp)
}
for (const d of departments) await d.save()
console.log(`创建 ${employees.length} 名员工（登录密码 Employee@123）`)

// ---------- 薪资 ----------
for (const [i, emp] of employees.entries()) {
  const basic = 9000 + i * 800
  const bonus = 1000 + (i % 3) * 500
  const deduction = 300 + (i % 2) * 100
  const salary = await Salary.create({
    employee: emp._id,
    basicpay: basic, bonuses: bonus, deductions: deduction,
    netpay: basic + bonus - deduction,
    currency: 'CNY',
    duedate: new Date(now.getFullYear(), now.getMonth() + 1, 5),
    paymentdate: i % 3 === 0 ? now : undefined,
    status: i % 3 === 0 ? 'Paid' : (i % 3 === 1 ? 'Pending' : 'Delayed'),
    organizationID: ORG,
  })
  emp.salary.push(salary._id)
}

// ---------- 考勤（最近 10 天） ----------
for (const [i, emp] of employees.entries()) {
  const logs = []
  for (let d = 0; d < 10; d++) {
    const day = new Date(now); day.setDate(now.getDate() - d)
    logs.push({
      logdate: day,
      logstatus: (d + i) % 7 === 0 ? 'Absent' : (d % 5 === 0 ? 'Not Specified' : 'Present'),
    })
  }
  const att = await Attendance.create({
    employee: emp._id,
    status: 'Present',
    attendancelog: logs,
    organizationID: ORG,
  })
  emp.attendance = att._id
}

// ---------- 请假 ----------
const leaveDefs = [
  ['年假', '家庭旅行', 'Approved'],
  ['病假', '身体不适就医', 'Pending'],
  ['事假', '个人事务处理', 'Rejected'],
  ['年假', '休息调整', 'Pending'],
]
for (let i = 0; i < leaveDefs.length; i++) {
  const [title, reason, status] = leaveDefs[i]
  const emp = employees[i % employees.length]
  const start = new Date(now); start.setDate(now.getDate() + i)
  const end = new Date(start); end.setDate(start.getDate() + 2)
  const leave = await Leave.create({
    employee: emp._id,
    startdate: start, enddate: end,
    title, reason, status,
    approvedby: status === 'Pending' ? undefined : HR,
    organizationID: ORG,
  })
  emp.leaverequest.push(leave._id)
}

// ---------- 公告 ----------
const noticeDefs = [
  ['关于国庆假期安排的通知', '各部门请注意：国庆假期为 10 月 1 日至 7 日，请提前安排好工作交接。'],
  ['新员工入职欢迎会', '本周五下午 3 点在一号会议室举行新员工欢迎会，请相关人员准时参加。'],
  ['系统维护通知', '本周日 22:00-24:00 将进行系统维护，期间部分功能可能不可用。'],
  ['9 月考勤统计已完成', '9 月考勤统计已发布，如有疑问请联系人事部。'],
]
for (const [title, content] of noticeDefs) {
  const notice = await Notice.create({
    title, content,
    audience: 'Department-Specific',
    department: departments[0]._id,
    createdby: HR,
    organizationID: ORG,
  })
  departments[0].notice.push(notice._id)
  // 给所有员工挂一条公告
  for (const emp of employees) emp.notice.push(notice._id)
}
await departments[0].save()

// ---------- 招聘 + 申请人 + 面试 ----------
const recruitDefs = [
  ['高级前端工程师', '负责公司前端架构与核心模块开发', '技术部'],
  ['市场专员', '负责市场活动策划与执行', '市场部'],
  ['HR 助理', '协助招聘与员工关系工作', '人事部'],
]
const applicantDefs = [
  ['黄明', 'Conduct-Interview'],
  ['徐芳', 'Pending'],
  ['何涛', 'Interview Completed'],
  ['马超', 'Rejected'],
  ['朱婷', 'Conduct-Interview'],
  ['胡军', 'Pending'],
]
let appIdx = 0
for (const [jobtitle, description, deptName] of recruitDefs) {
  const dept = departments.find(d => d.name === deptName)
  const recruit = await Recruitment.create({
    jobtitle, description, department: dept._id,
    application: [], organizationID: ORG,
  })
  for (let j = 0; j < 2 && appIdx < applicantDefs.length; j++, appIdx++) {
    const [name, status] = applicantDefs[appIdx]
    const applicant = await Applicant.create({
      firstname: name[0], lastname: name.slice(1),
      email: `applicant${appIdx}@example.com`,
      contactnumber: `1390000${String(2000 + appIdx)}`,
      appliedrole: jobtitle,
      recruitmentstatus: status,
      organizationID: ORG,
    })
    recruit.application.push(applicant._id)
    const interview = await Interviewinsight.create({
      applicant: applicant._id,
      interviewer: HR,
      feedback: status === 'Interview Completed' ? '技术能力扎实，沟通良好，建议录用。' : '',
      interviewdate: new Date(now.getTime() + (appIdx + 1) * 86400000),
      responsedate: status === 'Interview Completed' ? now : undefined,
      status: status === 'Interview Completed' ? 'Completed' : (status === 'Rejected' ? 'Canceled' : 'Pending'),
      organizationID: ORG,
    })
    void interview
  }
  await recruit.save()
}

// ---------- 审批请求 ----------
const requestDefs = [
  ['采购办公电脑', '申请为技术部采购 3 台开发用笔记本', 'Approved'],
  ['团建活动经费', '申请季度团建活动经费预算', 'Pending'],
  ['加班申请', '周末版本上线加班申请', 'Denied'],
]
for (let i = 0; i < requestDefs.length; i++) {
  const [requesttitle, requestconent, status] = requestDefs[i]
  const emp = employees[i]
  const req = await GenerateRequest.create({
    requesttitle, requestconent,
    employee: emp._id,
    department: emp.department,
    approvedby: status === 'Pending' ? undefined : HR,
    status,
    organizationID: ORG,
  })
  emp.generaterequest.push(req._id)
}

// ---------- 企业日历 ----------
const events = [
  ['季度总结会议', '全体部门参加季度工作总结', 3],
  ['员工生日会', '为当月生日员工举办庆祝活动', 10],
  ['消防安全演练', '组织全公司消防安全演练', 17],
]
for (const [eventtitle, description, days] of events) {
  const d = new Date(now); d.setDate(now.getDate() + days)
  await CorporateCalendar.create({
    eventtitle, description, eventdate: d,
    audience: '全公司', organizationID: ORG,
  })
}

// ---------- 余额/薪资支出图表 ----------
const balances = [
  { title: '1月预算', expensemonth: 'Jan', availableamount: 120000, totalexpenses: 80000, description: '一月薪资预算执行' },
  { title: '2月预算', expensemonth: 'Feb', availableamount: 115000, totalexpenses: 85000, description: '二月薪资预算执行' },
  { title: '3月预算', expensemonth: 'Mar', availableamount: 130000, totalexpenses: 70000, description: '三月薪资预算执行' },
  { title: '4月预算', expensemonth: 'Apr', availableamount: 100000, totalexpenses: 100000, description: '四月薪资预算执行' },
  { title: '5月预算', expensemonth: 'May', availableamount: 140000, totalexpenses: 60000, description: '五月薪资预算执行' },
  { title: '6月预算', expensemonth: 'Jun', availableamount: 135000, totalexpenses: 65000, description: '六月薪资预算执行' },
]
for (const b of balances) {
  await Balance.create({ ...b, submitdate: now, createdBy: HR, organizationID: ORG })
}

// 保存员工引用数组
for (const emp of employees) await emp.save()

console.log('✅ Mock 数据生成完成：')
console.log('  部门 4 / 员工 8 / 薪资 8 / 考勤 8 / 请假 4 / 公告 4')
console.log('  招聘 3 / 申请人 6 / 面试 6 / 审批请求 3 / 日历 3 / 余额 6')
console.log('  员工登录：邮箱如 zhangsan@heiqiaoba.com，统一密码 Employee@123')
await mongoose.disconnect()
