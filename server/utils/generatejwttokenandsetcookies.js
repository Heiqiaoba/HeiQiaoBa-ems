import jwt from 'jsonwebtoken'

// Cookie 的 secure / sameSite 由环境驱动：本地 HTTP 开发可正常写入，
// 生产（HTTPS + 跨站前端）才启用 secure + none。
const isProduction = process.env.NODE_ENV === 'production'

const cookieOptions = {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
}

// tokenVersion 写入 JWT；重置密码后用户文档的 tokenVersion +1，
// 旧 token 的版本号就与数据库不一致，中间件会拒绝，实现"重置密码使旧会话失效"。
export const GenerateJwtTokenAndSetCookiesEmployee = (res, EMid, EMrole, ORGID, tokenVersion = 0) => {
    const token = jwt.sign({ EMid, EMrole, ORGID, tokenVersion }, process.env.JWT_SECRET, { expiresIn: '7d' })

    res.cookie("EMtoken", token, cookieOptions)

    return token
}

export const GenerateJwtTokenAndSetCookiesHR = (res, HRid, HRrole, ORGID, tokenVersion = 0) => {
    const token = jwt.sign({ HRid, HRrole, ORGID, tokenVersion }, process.env.JWT_SECRET, { expiresIn: '7d' })

    res.cookie("HRtoken", token, cookieOptions)

    return token
}

// 未验证用户登录失败时下发：仅可用于邮箱验证接口（1 小时），防止验证死结。
export const SetVerificationCookieEmployee = (res, EMid, ORGID) => {
    const token = jwt.sign({ EMid, ORGID, purpose: 'verify' }, process.env.JWT_SECRET, { expiresIn: '1h' })
    res.cookie("EMtoken", token, { ...cookieOptions, maxAge: 60 * 60 * 1000 })
    return token
}

export const SetVerificationCookieHR = (res, HRid, ORGID) => {
    const token = jwt.sign({ HRid, ORGID, purpose: 'verify' }, process.env.JWT_SECRET, { expiresIn: '1h' })
    res.cookie("HRtoken", token, { ...cookieOptions, maxAge: 60 * 60 * 1000 })
    return token
}
