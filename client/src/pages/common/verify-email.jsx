import { Mail, ArrowRight } from "lucide-react"
import { ErrorPopup } from "../../components/common/error-popup"
import { AuthCard } from "../../components/common/AuthCard.jsx"
import { useI18n } from "../../i18n/index.jsx"

export const ResetVerifyEmailPage = ({ handleverifyemail, handleverifybutton, emailvalue, targetstate }) => {
    const { t } = useI18n()
    return (
        <>
            {targetstate.error.status ? <ErrorPopup error={targetstate.error.message} /> : null}
            <AuthCard icon={Mail} title={t('auth.verifyEmailAddressTitle')} subtitle={t('auth.enterYourEmail')}>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="email" className="hqb-label">{t('auth.emailAddress')}</label>
                        <div className="relative">
                            <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input id="email" name="email" type="email" required autoComplete="email"
                                value={emailvalue} onChange={handleverifyemail} placeholder="name@company.com"
                                className="hqb-input pl-10" />
                        </div>
                    </div>
                    <button onClick={handleverifybutton} className="hqb-btn-primary w-full py-2.5">
                        {t('auth.verifyEmailButton')} <ArrowRight size={16} />
                    </button>
                </div>
            </AuthCard>
        </>
    )
}
