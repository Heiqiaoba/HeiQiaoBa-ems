# i18n 改造规约（供 AI 协作者遵守）

本项目已引入轻量 i18n（对齐个人博客 `HeiQiaoBa-personal-site` 的实现）。

## 使用方式

```jsx
import { useI18n } from '../../i18n/index.jsx'
const { t, lang, setLang } = useI18n()
// JSX 中：{t('some.key')}
// 带参数：{t('employee.recordsCount', 3)}  → 字典里对应函数 (n) => `...`
```

- 框架：`src/i18n/index.jsx`（LangProvider + useI18n + 浏览器语言探测 + localStorage 持久化）
- 字典：`src/i18n/dict.js`（zh / en 两份，按模块分组）
- 语言切换按钮：`src/components/common/LangSwitch.jsx`

## 改造规则（强制）

1. **只替换"用户可见的界面文案"**：JSX 文本节点、按钮文字、placeholder、aria-label、toast 标题/描述、alert/confirm 文字。
2. **不要翻译**：技术标识符、变量名、API 路径、CSS class（含 hqb- 前缀）、模型字段名、type 字符串、console 日志、代码注释。
3. 优先复用 `dict.js` 已有 key；确实需要新文案时**同时在 zh 和 en 两边补上**，key 用 `模块.语义` 命名（如 `hr.salary.basicpay`）。
4. 动态拼接的文案（如 `共 N 条记录`）在字典里定义为函数，调用 `t(key, ...args)`。
5. 每个被改的组件文件顶部加 `import { useI18n } from '...'`，并在组件函数体内 `const { t } = useI18n()`。
6. 保持 hqb- class 前缀与 Tailwind 类名不变，只动文案。
7. 不要改 `src/i18n/*`（框架由 lead 统一维护），如需新 key 请在报告里列出，由 lead 合并；或谨慎地直接在 dict.js 两边同时新增（需说明）。
8. 不要改 server/、不要 git commit、不要改 client/dist。
