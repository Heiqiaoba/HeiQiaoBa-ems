import jwt from 'jsonwebtoken'
import { Employee } from '../models/Employee.model.js'
import { HumanResources } from '../models/HR.model.js'
import { getCachedTokenVersion } from '../utils/tokenVersionCache.js'

// 邮箱验证接口专用中间件：接受正常令牌，也接受登录失败时下发的 purpose=verify 短期令牌。
// 解开"未验证→登录失败→没有 token→无法验证"的死结；业务接口只接受正常令牌。
export const VerifyEmployeeVerificationToken = (req, res, next) => {
    const token = req.cookies.EMtoken
    if (!token) {
        return res.status(401).json({ success: false, message: "请先登录以验证邮箱", gologin: true })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.EMid = decoded.EMid
        req.ORGID = decoded.ORGID
        next()
    } catch (error) {
        res.clearCookie("EMtoken")
        return res.status(401).json({ success: false, message: "Invalid or expired token", gologin: true })
    }
}

export const VerifyHRVerificationToken = async (req, res, next) => {
    const token = req.cookies.HRtoken
    if (!token) {
        return res.status(401).json({ success: false, message: "请先登录以验证邮箱", gologin: true })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.HRid = decoded.HRid
        req.ORGID = decoded.ORGID
        // 审计日志用：取操作者姓名（失败不阻塞请求）
        try {
            const hr = await HumanResources.findById(decoded.HRid).select("firstname lastname").lean()
            req.HRname = hr ? `${hr.firstname ?? ""} ${hr.lastname ?? ""}`.trim() : ""
        } catch (e) { req.HRname = "" }
        next()
    } catch (error) {
        res.clearCookie("HRtoken")
        return res.status(401).json({ success: false, message: "Invalid or expired token", gologin: true })
    }
}

export const VerifyEmployeeToken = async (req, res, next) => {
    const token = req.cookies.EMtoken
    if (!token) {
        return res.status(401).json({ success: false, message: "Unauthorized access", gologin: true })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        if (!decoded || decoded.purpose === "verify") {
            res.clearCookie("EMtoken")
            return res.status(403).json({ success: false, message: "请先完成邮箱验证", gologin: true })
        }
        // 校验 tokenVersion：命中缓存不查库，miss 才查库并回填
        const currentVersion = await getCachedTokenVersion('employee', decoded.EMid, async () => {
            const employee = await Employee.findById(decoded.EMid).select('tokenVersion employmentstatus')
            return employee ? (employee.tokenVersion ?? 0) : null
        })
        if (currentVersion === null || (decoded.tokenVersion ?? 0) !== currentVersion) {
            res.clearCookie("EMtoken")
            return res.status(401).json({ success: false, message: "会话已失效，请重新登录", gologin: true })
        }
        // 停用员工立即失去访问权（不依赖 token 过期）
        const statusDoc = await Employee.findById(decoded.EMid).select('employmentstatus').lean()
        if (statusDoc && statusDoc.employmentstatus === "Inactive") {
            res.clearCookie("EMtoken")
            return res.status(403).json({ success: false, message: "账号已停用，请联系 HR / Account deactivated, contact HR", gologin: true })
        }
        req.EMid = decoded.EMid
        req.EMrole = decoded.EMrole
        req.ORGID = decoded.ORGID
        next()
    } catch (error) {
        res.clearCookie("EMtoken")
        return res.status(401).json({ success: false, message: "Invalid or expired token", gologin: true })
    }
}

export const VerifyhHRToken = async (req, res, next) => {
    const token = req.cookies.HRtoken
    if (!token) {
        return res.status(401).json({ success: false, message: "Unauthorized access", gologin: true })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        if (!decoded || decoded.purpose === "verify") {
            res.clearCookie("HRtoken")
            return res.status(403).json({ success: false, message: "请先完成邮箱验证", gologin: true })
        }
        const currentVersion = await getCachedTokenVersion('hr', decoded.HRid, async () => {
            const hr = await HumanResources.findById(decoded.HRid).select('tokenVersion')
            return hr ? (hr.tokenVersion ?? 0) : null
        })
        if (currentVersion === null || (decoded.tokenVersion ?? 0) !== currentVersion) {
            res.clearCookie("HRtoken")
            return res.status(401).json({ success: false, message: "会话已失效，请重新登录", gologin: true })
        }
        req.HRid = decoded.HRid
        req.ORGID = decoded.ORGID
        // 审计日志用：取操作者姓名（失败不阻塞请求）
        try {
            const hrDoc = await HumanResources.findById(decoded.HRid).select("firstname lastname").lean()
            req.HRname = hrDoc ? `${hrDoc.firstname ?? ""} ${hrDoc.lastname ?? ""}`.trim() : ""
        } catch (e) { req.HRname = "" }
        req.Role = decoded.HRrole
        next()
    } catch (error) {
        res.clearCookie("HRtoken")
        return res.status(401).json({ success: false, message: "Invalid or expired token", gologin: true })
    }
}
