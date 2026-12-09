import { Link } from "react-router-dom"
import { Send, ArrowLeft, AlertTriangle } from "lucide-react"
import { AuthCard } from "./AuthCard.jsx"
import { useI18n } from "../../i18n/index.jsx"

export const ResetEmailConfirmaction = ({ redirectpath }) => {
    const { t } = useI18n()
    return (
        <AuthCard icon={Send} title={t('auth.resetEmailSent')} subtitle={t('auth.getResetEmail')}>
            <div className="space-y-4">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                    {t('auth.resetEmailSent')}
                </div>
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                    {t('auth.resetEmailDoNotForward')}
                </div>
                <Link to={redirectpath} className="hqb-btn-primary flex w-full py-2.5">
                    <ArrowLeft size={16} /> {t('auth.backToLogin')}
                </Link>
            </div>
        </AuthCard>
    )
}
