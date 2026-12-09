/**
 * 轻量 i18n：不引入额外依赖，用 Context 提供 t() 与语言切换。
 * 与博客项目（HeiQiaoBa-personal-site）的实现保持一致：
 * 语言持久化到 localStorage，首次访问按浏览器语言自动选择。
 */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { dict } from './dict.js'

const LangContext = createContext(null)
const STORAGE_KEY = 'site-lang'

function detectInitialLang() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'zh' || stored === 'en') return stored
  } catch {
    // 隐私模式下 localStorage 不可用，忽略
  }
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

/** 语言 Provider：包裹在整个应用外层，提供 t(key) 与切换方法。 */
export function LangProvider({ children }) {
  const [lang, setLang] = useState(detectInitialLang)

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // 忽略写入失败
    }
  }, [lang])

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: (key, ...args) => {
        const template = dict[lang][key] ?? key
        return typeof template === 'function' ? template(...args) : template
      },
    }),
    [lang],
  )

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

/** 取 i18n 上下文；必须在 LangProvider 内使用。 */
export function useI18n() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useI18n must be used within LangProvider')
  return ctx
}
