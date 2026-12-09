// 一次性迁移脚本：把改造前已存在、未设置 isverified 的用户标记为已验证。
// 背景：本次改造给登录加上 isverified 校验；存量用户若没有该字段会被 Mongoose 应用默认 false，
// 导致老账号无法登录且无法通过验证接口（因为登录失败才下发验证令牌，老流程走不通）。
// 用法：node scripts/mark-legacy-verified.js
// 仅更新 isverified !== true 的文档；已是 false 且确属未验证的新用户请用 --force 之外的默认行为谨慎判断。
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { fileURLToPath } from 'url'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const { Employee } = await import('../models/Employee.model.js')
const { HumanResources } = await import('../models/HR.model.js')

if (!process.env.MONGODB_URI) {
  console.error('❌ 请在 server/.env 中配置 MONGODB_URI')
  process.exit(1)
}

await mongoose.connect(process.env.MONGODB_URI)

const employeeResult = await Employee.updateMany(
  { isverified: { $ne: true } },
  { $set: { isverified: true } }
)
const hrResult = await HumanResources.updateMany(
  { isverified: { $ne: true } },
  { $set: { isverified: true } }
)

console.log(`✅ 迁移完成：员工 ${employeeResult.modifiedCount} 条，HR ${hrResult.modifiedCount} 条已标记为已验证`)
await mongoose.disconnect()
