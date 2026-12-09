import { ResetEmailConfirmaction } from "../../components/common/reset-email-confirm.jsx"
import { useI18n } from "../../i18n/index.jsx"
export const ResetMailConfirmPage = () => {
    const { t } = useI18n()
    return (
        <ResetEmailConfirmaction redirectpath={"/auth/HR/login"} heading={t('auth.forgotPasswordTitle')} />
    ) 
}