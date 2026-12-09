import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp"
import { MailCheck } from "lucide-react"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { AuthCard } from "./AuthCard.jsx"
import { useI18n } from "../../i18n/index.jsx"

export const Verify_Email_Component = ({ value, handleCodeValue, handleOTPsubmit }) => {
    const { t } = useI18n()
    return (
        <AuthCard icon={MailCheck} title={t('auth.verifyEmailHeading')} subtitle={t('auth.verificationCode')}>
            <div className="flex flex-col items-center gap-6">
                <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS_AND_CHARS} value={value} onChange={handleCodeValue}>
                    <InputOTPGroup className="flex gap-2">
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                            <InputOTPSlot key={i} index={i} className="h-12 w-10 rounded-lg border-slate-300 text-lg font-semibold focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
                        ))}
                    </InputOTPGroup>
                </InputOTP>
                <button onClick={handleOTPsubmit} className="hqb-btn-primary w-full py-2.5">{t('auth.submit')}</button>
            </div>
        </AuthCard>
    )
}
