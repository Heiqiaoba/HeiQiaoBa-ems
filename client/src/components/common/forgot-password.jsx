import { Link } from "react-router-dom"
import { Mail, ArrowLeft } from "lucide-react"
import { ErrorPopup } from "./error-popup"
import { AuthCard } from "./AuthCard.jsx"
import { useI18n } from "../../i18n/index.jsx"

export const ForgotPassowrd = ({ handleforgotpasswordsubmit, handlesforgotpasswordform, targetState, redirectpath }) => {
    const { t } = useI18n()
    return (
        <>
            {targetState.error.status ? <ErrorPopup error={targetState.error.message} /> : null}
            <AuthCard icon={Mail} title={t('auth.enterYourEmail')} subtitle={t('auth.forgotPassword')} backTo={redirectpath}>
                <form className="space-y-4" onSubmit={handleforgotpasswordsubmit}>
                    <div>
                        <label htmlFor="email" className="hqb-label">{t('auth.emailAddress')}</label>
                        <div className="relative">
                            <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input id="email" name="email" type="email" required autoComplete="email"
                                onChange={handlesforgotpasswordform} placeholder="name@company.com" className="hqb-input pl-10" />
                        </div>
                    </div>
                    <button type="submit" className="hqb-btn-primary w-full py-2.5">{t('auth.getResetEmail')}</button>
                    <Link to={redirectpath} className="hqb-btn-secondary flex w-full py-2.5">
                        <ArrowLeft size={16} /> {t('auth.backToLogin')}
                    </Link>
                </form>
            </AuthCard>
        </>
    )
}
