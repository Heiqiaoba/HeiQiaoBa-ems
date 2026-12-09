import { useI18n } from '../../i18n/index.jsx'

// 语言切换按钮：点击在 中文 / English 间切换，文案取自 i18n 字典。
export const LangSwitch = ({ className = '' }) => {
  const { t, lang, setLang } = useI18n()
  return (
    <button
      type="button"
      aria-label="switch language"
      onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
      className={`rounded px-2 py-1 font-bold text-blue-700 hover:bg-blue-50 ${className}`}
    >
      {t('lang.switch')}
    </button>
  )
}
