import crypto from 'crypto'

// 生成数字验证码：使用密码学安全的随机源，避免 Math.random() 被预测。
export const GenerateVerificationToken = (limit) => {
    let OTP = ''
    for (let i = 0; i < limit; i++) {
        OTP += crypto.randomInt(0, 10)
    }
    return OTP
}
