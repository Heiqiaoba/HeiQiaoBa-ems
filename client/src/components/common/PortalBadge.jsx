/**
 * 门户入口胶囊：博客与 EMS 统一样式，放在页面左上角，用于跳转项目门户。
 * 样式：实心渐变背景 + 白色文字/图标，新标签页打开，不影响当前系统。
 * 由 RootLayout 挂载在文档流顶栏（非 fixed），不覆盖页面原有内容。
 */
import { useI18n } from "../../i18n/index.jsx"
import { PORTAL_URL } from "../../lib/portal.js"

export function PortalBadge() {
    const { t } = useI18n()
    return (
        <a
            href={PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={t('portal.badge')}
            className="hqb-portal-badge inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-pink-500 px-2.5 py-1 text-xs font-medium text-white shadow-sm transition hover:shadow-lg hover:brightness-110"
        >
            <span aria-hidden>🚀</span>
            <span>{t('portal.badge')}</span>
            <span aria-hidden className="text-[10px] opacity-80">↗</span>
        </a>
    )
}
