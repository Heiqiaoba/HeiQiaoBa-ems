// 只读体验账号卡片：放在登录表单内，展示后端下发的游客账号并支持一键填入。
// 设计目标：在登录页一眼可见、视觉上与登录表单一体、点击即可体验。
import { Eye, Info, WandSparkles } from "lucide-react"
import { useI18n } from "../../i18n/index.jsx"

export const DemoAccountCard = ({ demo, roleLabel, onFill }) => {
    const { t } = useI18n()
    if (!demo) return null
    return (
        <div className="hqb-demo-card mb-5 overflow-hidden rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50 to-indigo-50 shadow-sm">
            {/* 顶部标题栏 */}
            <div className="flex items-center gap-2 border-b border-sky-200/70 bg-white/60 px-3 py-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-100 text-sky-600">
                    <Eye size={16} strokeWidth={2.2} />
                </span>
                <div className="leading-tight">
                    <p className="text-sm font-bold text-sky-900">{t('login.demo.title')}</p>
                    <p className="text-[11px] text-sky-600">{roleLabel}</p>
                </div>
            </div>

            {/* 说明文字 */}
            <p className="flex items-start gap-1.5 px-3 pt-2.5 text-xs leading-relaxed text-slate-600">
                <Info size={13} className="mt-0.5 shrink-0 text-sky-500" />
                {t('login.demo.desc')}
            </p>

            {/* 账号密码 */}
            <dl className="mx-3 mt-2.5 space-y-1.5 rounded-lg bg-white/80 px-3 py-2 ring-1 ring-sky-100">
                <div className="flex items-center justify-between gap-2">
                    <dt className="text-[11px] font-semibold text-slate-400">{t('auth.emailAddress')}</dt>
                    <dd className="select-all font-mono text-xs font-semibold text-slate-800">{demo.email}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                    <dt className="text-[11px] font-semibold text-slate-400">{t('auth.password')}</dt>
                    <dd className="select-all font-mono text-xs font-semibold text-slate-800">{demo.password}</dd>
                </div>
            </dl>

            {/* 一键填入 */}
            <div className="px-3 pb-3 pt-2.5">
                <button
                    type="button"
                    onClick={onFill}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-300"
                >
                    <WandSparkles size={15} />
                    {t('login.demo.fill')}
                </button>
            </div>
        </div>
    )
}
