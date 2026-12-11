import { Link } from "react-router-dom"
import { UserRound, ShieldCheck, ArrowRight, Sparkles, Globe2 } from "lucide-react"
import { useI18n } from "../../i18n/index.jsx"
import { LangSwitch } from "../../components/common/LangSwitch.jsx"
import { PORTAL_URL } from "../../lib/portal.js"

export const EntryPage = () => {
    const { t } = useI18n()
    return (
        <div className="hqb-app-canvas relative overflow-hidden">
            {/* 背景装饰 */}
            <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />

            <div className="relative flex min-h-screen flex-col">
                {/* 顶栏 */}
                <header className="flex items-center justify-between px-6 py-5 sm:px-10">
                    <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 text-lg font-bold text-white shadow-md">H</span>
                        <div className="leading-tight">
                            <p className="text-sm font-bold text-slate-900">HeiQiaoBa EMS</p>
                            <p className="text-[11px] text-slate-500">{t('app.name')}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <a href={PORTAL_URL} target="_blank" rel="noopener noreferrer"
                            className="text-sm font-medium text-slate-500 transition hover:text-indigo-600">
                            {t('common.backToPortal')}
                        </a>
                        <LangSwitch />
                    </div>
                </header>

                {/* 主体 */}
                <main className="flex flex-1 flex-col items-center justify-center px-6 pb-16">
                    <div className="mb-10 text-center">
                        <span className="hqb-badge-info mb-4 inline-flex items-center gap-1.5">
                            <Sparkles size={13} /> HeiQiaoBa Enterprise Suite
                        </span>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                            {t('entry.welcome')}
                        </h1>
                    </div>

                    <div className="grid w-full max-w-3xl gap-5 sm:grid-cols-2">
                        <Link to="/auth/HR/login" className="hqb-card group p-7 transition-all hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg">
                            <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-100">
                                <ShieldCheck size={28} strokeWidth={2} />
                            </span>
                            <h2 className="mt-6 text-xl font-bold text-slate-900">{t('auth.entry.hrAdmin')}</h2>
                            <p className="mt-2 text-sm leading-relaxed text-slate-500">{t('entry.hr.desc')}</p>
                            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
                                {t('common.enter') ?? t('auth.signin')} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                            </span>
                        </Link>

                        <Link to="/auth/employee/login" className="hqb-card group p-7 transition-all hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg">
                            <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-100">
                                <UserRound size={28} strokeWidth={2} />
                            </span>
                            <h2 className="mt-6 text-xl font-bold text-slate-900">{t('auth.entry.employee')}</h2>
                            <p className="mt-2 text-sm leading-relaxed text-slate-500">{t('entry.employee.desc')}</p>
                            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600">
                                {t('common.enter') ?? t('auth.signin')} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                            </span>
                        </Link>
                    </div>

                    <p className="mt-12 flex items-center gap-1.5 text-xs text-slate-400">
                        <Globe2 size={13} /> © {new Date().getFullYear()} HeiQiaoBa · {t('app.name')}
                    </p>
                </main>
            </div>
        </div>
    )
}
