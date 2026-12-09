// 创建只读游客体验账号（HR 游客 + 员工游客）。
// 用法：cd server && node scripts/seed-viewers.js
// 幂等：账号已存在则跳过。账号密码同时打印出来，需写入 server/.env 供登录页展示。

import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { HumanResources } from '../models/HR.model.js'
import { Employee } from '../models/Employee.model.js'
import { Organization } from '../models/Organization.model.js'
import { Department } from '../models/Department.model.js'

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/heiqiaoba_ems'
await mongoose.connect(uri)
console.log('Connected to MongoDB')

const org = await Organization.findOne({ name: 'HeiQiaoBa' })
if (!org) {
  console.error('请先创建组织 HeiQiaoBa（运行 seed-mock.js 或注册 HR）。')
  process.exit(1)
}

const demo = {
  hr: { email: 'hr-viewer@heiqiaoba.com', password: 'Viewer@123456' },
  employee: { email: 'emp-viewer@heiqiaoba.com', password: 'Viewer@123456' },
}
const hashed = await bcrypt.hash(demo.hr.password, 10)
const now = new Date()

// HR 游客
let hr = await HumanResources.findOne({ email: demo.hr.email })
if (hr) {
  console.log('HR 游客已存在，跳过')
} else {
  hr = await HumanResources.create({
    firstname: 'HR',
    lastname: 'Viewer',
    email: demo.hr.email,
    password: hashed,
    contactnumber: '13900009999',
    role: 'HR-Viewer',
    isverified: true,
    tokenVersion: 0,
    organizationID: org._id,
  })
  org.HRs.push(hr._id)
  await org.save()
  console.log('创建 HR 游客:', demo.hr.email)
}

// 员工游客（挂到技术部）
let emp = await Employee.findOne({ email: demo.employee.email })
if (emp) {
  console.log('员工游客已存在，跳过')
} else {
  const dept = await Department.findOne({ name: '技术部', organizationID: org._id })
  emp = await Employee.create({
    firstname: 'Employee',
    lastname: 'Viewer',
    email: demo.employee.email,
    password: hashed,
    contactnumber: '13900009998',
    role: 'Employee-Viewer',
    isverified: true,
    tokenVersion: 0,
    department: dept?._id,
    organizationID: org._id,
    // attendance 是单个 ObjectId，稍后赋值；其余为数组
    notice: [], salary: [], leaverequest: [], generaterequest: [],
  })
  if (dept) {
    dept.employees.push(emp._id)
    await dept.save()
  }
  // 游客也挂几条只读数据，方便演示（若已有 mock 数据）
  const [Salary, Attendance, Notice, Leave] = await Promise.all([
    import('../models/Salary.model.js').then(m => m.Salary),
    import('../models/Attendance.model.js').then(m => m.Attendance),
    import('../models/Notice.model.js').then(m => m.Notice),
    import('../models/Leave.model.js').then(m => m.Leave),
  ])
  const salary = await Salary.findOne({ organizationID: org._id })
  const attendance = await Attendance.findOne({ organizationID: org._id })
  const notices = await Notice.find({ organizationID: org._id }).limit(3)
  const leave = await Leave.findOne({ organizationID: org._id })
  if (salary) emp.salary.push(salary._id)
  if (attendance) emp.attendance = attendance._id
  emp.notice.push(...notices.map(n => n._id))
  if (leave) emp.leaverequest.push(leave._id)
  await emp.save()
  console.log('创建员工游客:', demo.employee.email)
}

console.log('')
console.log('请将以下配置写入 server/.env（登录页据此展示游客账号）：')
console.log(`DEMO_HR_EMAIL=${demo.hr.email}`)
console.log(`DEMO_HR_PASSWORD=${demo.hr.password}`)
console.log(`DEMO_EMPLOYEE_EMAIL=${demo.employee.email}`)
console.log(`DEMO_EMPLOYEE_PASSWORD=${demo.employee.password}`)

await mongoose.disconnect()
