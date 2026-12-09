import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp"
import { Button } from "@/components/ui/button"
import {
    InputOTP,
    InputOTPGroup,
      InputOTPSlot,
} from "@/components/ui/input-otp"
import { useI18n } from "../../i18n/index.jsx"
export const Verify_Email_Component = ({ value, handleCodeValue, handleOTPsubmit }) => {
    const { t } = useI18n()
    return (
        <div className="hqb-verifyemail flex h-[100vh] justify-center items-center">
            <div className="hqb-verify-email flex flex-col justify-center items-center gap-5 border-4 border-blue-700 min-[250px]:border-2 rounded-lg p-4 box-border">
                <div className="hqb-heading-email min-[250px]:text-center">
                    {t('auth.verifyEmailHeading')}
                </div>
                <div className="hqb-otp-box-content">
                    <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS_AND_CHARS} value={value} onChange={(value) => handleCodeValue(value)}>
                        <InputOTPGroup className="flex gap-2 text-xl font-bold">
                            <InputOTPSlot index={0} className="border-2 border-blue-600" />
                            <InputOTPSlot index={1} className="border-2 border-blue-600" />
                            <InputOTPSlot index={2} className="border-2 border-blue-600" />
                            <InputOTPSlot index={3} className="border-2 border-blue-600" />
                            <InputOTPSlot index={4} className="border-2 border-blue-600" />
                            <InputOTPSlot index={5} className="border-2 border-blue-600" />
                            {/* <InputOTPSlot index={6} />
                        <InputOTPSlot index={7} /> */}
                        </InputOTPGroup>
                    </InputOTP>
                </div>
                <div className="hqb-submit-button">
                    <Button className="bg-blue-700 border-2 border-blue-700 font-bold text-white hover:text-blue-700 hover:bg-white" onClick={handleOTPsubmit}>{t('auth.submit')}</Button>
                </div>
            </div>
        </div>
    )
}
