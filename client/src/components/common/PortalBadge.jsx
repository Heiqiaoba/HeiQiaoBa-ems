/**
 * 门户入口胶囊：博客与 EMS 统一样式，悬浮在页面左上角，用于跳转项目门户。
 * 由 RootLayout 全局挂载，覆盖登录页、入口页与各工作台；
 * target=_blank 新标签页打开，不影响当前系统。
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
            className="hqb-portal-badge fixed left-3 top-3 z-50 inline-flex items-center rounded-full p-[1px] bg-gradient-to-r from-amber-500 to-pink-500 shadow-md transition hover:shadow-lg sm:left-4 sm:top-4"
        >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-medium bg-clip-text text-transparent bg-gradient-to-r from-amber-500 to-pink-500 dark:!bg-[#1f1f1f]">
                <span aria-hidden>🚀</span>
                {t('portal.badge')}
                <span aria-hidden className="text-[10px]">↗</span>
            </span>
        </a>
    )
}
