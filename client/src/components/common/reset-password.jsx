import { LockKeyhole } from "lucide-react"
import { ErrorPopup } from "./error-popup"
import { AuthCard } from "./AuthCard.jsx"
import { useI18n } from "../../i18n/index.jsx"

export const Reset_Password = ({ handlepasswordsubmit, handlepasswordform, passworderror, targetstate }) => {
    const { t } = useI18n()
    return (
        <>
            {targetstate.error.status ? <ErrorPopup error={targetstate.error.message} /> : null}
            {passworderror ? <ErrorPopup error={t('auth.passwordNoMatch')} /> : null}
            <AuthCard icon={LockKeyhole} title={t('auth.enterNewPassword')} subtitle={t('auth.password')}>
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handlepasswordsubmit(e) }}>
                    <div>
                        <label htmlFor="new-password" className="hqb-label">{t('auth.password')}</label>
                        <div className="relative">
                            <LockKeyhole size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input id="new-password" name="password" type="password" required minLength={8}
                                onChange={handlepasswordform} placeholder="••••••••" className="hqb-input pl-10" />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="repeat-password" className="hqb-label">{t('auth.repeatPassword')}</label>
                        <div className="relative">
                            <LockKeyhole size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input id="repeat-password" name="repeatpassword" type="password" required minLength={8}
                                onChange={handlepasswordform} placeholder="••••••••" className="hqb-input pl-10" />
                        </div>
                    </div>
                    <button type="submit" className="hqb-btn-primary w-full py-2.5">{t('common.confirm')}</button>
                </form>
            </AuthCard>
        </>
    )
}
