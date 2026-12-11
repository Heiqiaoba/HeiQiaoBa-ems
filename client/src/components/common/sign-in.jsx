import { ErrorPopup } from "./error-popup"
import { Link } from "react-router-dom"
import { useEffect, useState } from "react"
import { ShieldCheck, UserRound, ArrowRight, Sparkles, Globe2, LockKeyhole, Mail } from "lucide-react"
import { useI18n } from "../../i18n/index.jsx"
import { apiService } from "../../redux/apis/APIService"
import { DemoAccountCard } from "./DemoAccountCard.jsx"
import { PORTAL_URL } from "../../lib/portal.js"

export const SignIn = ({ handlesigninform, handlesigninsubmit, targetedstate, statevalue, redirectpath, demoType }) => {
    const { t } = useI18n()
    const [demo, setDemo] = useState(null)
    const isHR = demoType === "HR"

    useEffect(() => {
        if (!demoType) return
        let cancelled = false
        apiService.get("/api/v1/public-config")
            .then((res) => {
                if (cancelled) return
                setDemo(isHR ? res.data?.demoHR : res.data?.demoEmployee)
            })
            .catch(() => { /* 公开配置不可用时静默忽略 */ })
        return () => { cancelled = true }
    }, [demoType, isHR])

    const fillDemo = () => {
        if (!demo) return
        handlesigninform({ target: { name: "email", value: demo.email } })
        handlesigninform({ target: { name: "password", value: demo.password } })
    }

    return (
        <div className="hqb-auth-shell">
            {targetedstate.error.status ? <ErrorPopup error={targetedstate.error.message} /> : null}

            {/* 左侧品牌面板 */}
            <aside className="hqb-auth-aside">
                <div>
                    <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-lg font-bold text-white ring-1 ring-white/30">H</span>
                        <div className="leading-tight">
                            <p className="text-lg font-bold text-white">HeiQiaoBa EMS</p>
                            <p className="text-xs text-indigo-200">{t('app.name')}</p>
                        </div>
                    </div>
                    <div className="mt-20 max-w-md">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-100 ring-1 ring-white/20">
                            <Sparkles size={13} /> {t('entry.welcome')}
                        </span>
                        <h2 className="mt-5 text-4xl font-bold leading-tight text-white">
                            {isHR ? t('auth.entry.hrAdmin') : t('auth.entry.employee')}
                        </h2>
                        <p className="mt-4 text-sm leading-relaxed text-indigo-100/90">
                            {isHR ? t('entry.hr.desc') : t('entry.employee.desc')}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-indigo-200/80">
                    <Globe2 size={14} /> © {new Date().getFullYear()} HeiQiaoBa
                </div>
            </aside>

            {/* 右侧表单 */}
            <main className="hqb-auth-panel">
                <div className="hqb-auth-card">
                    <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-indigo-600">
                        ← {t('common.back') ?? t('auth.backToLogin')}
                    </Link>
                    <a href={PORTAL_URL} target="_blank" rel="noopener noreferrer"
                        className="mb-6 -mt-2 block text-xs font-medium text-slate-400 transition hover:text-indigo-600">
                        {t('common.backToPortal')}
                    </a>

                    <div className="mb-6 flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            {isHR ? <ShieldCheck size={22} /> : <UserRound size={22} />}
                        </span>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t('auth.signinToAccount')}</h1>
                            <p className="text-xs text-slate-500">{isHR ? t('entry.hr.desc') : t('entry.employee.desc')}</p>
                        </div>
                    </div>

                    <DemoAccountCard demo={demo} roleLabel={isHR ? t('auth.entry.hrAdmin') : t('auth.entry.employee')} onFill={fillDemo} />

                    <form className="space-y-4" onSubmit={handlesigninsubmit}>
                        <div>
                            <label htmlFor="email" className="hqb-label">{t('auth.emailAddress')}</label>
                            <div className="relative">
                                <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    id="email" name="email" type="email" required autoComplete="email"
                                    value={statevalue.email} onChange={handlesigninform}
                                    placeholder="name@company.com"
                                    className="hqb-input pl-10"
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between">
                                <label htmlFor="password" className="hqb-label">{t('auth.password')}</label>
                                <Link to={redirectpath} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                                    {t('auth.forgotPassword')}
                                </Link>
                            </div>
                            <div className="relative">
                                <LockKeyhole size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    id="password" name="password" type="password" required autoComplete="current-password"
                                    value={statevalue.password} onChange={handlesigninform}
                                    placeholder="••••••••"
                                    className="hqb-input pl-10"
                                />
                            </div>
                        </div>

                        <button type="submit" className="hqb-btn-primary w-full py-2.5">
                            {t('auth.signin')} <ArrowRight size={16} />
                        </button>
                    </form>
                </div>
            </main>
        </div>
    )
}
