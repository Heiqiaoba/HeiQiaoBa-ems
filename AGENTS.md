# AI 协作规范（AGENTS.md）

> 本项目是 HeiQiaoBa 基于 MERN 员工管理系统的私有化改造 fork，托管于
> `https://github.com/Heiqiaoba/HeiQiaoBa-ems`。本文件供 AI 助手与人类协作者共同遵守。

## 项目定位

- 这是 HeiQiaoBa 的个人项目，保留原项目业务功能，去除原作者标识、演示账号与第三方服务绑定。
- 与原上游仓库无协作关系：**不向上游提 PR / issue**。
- fork 改写、品牌替换、功能增删均可正常进行。

## Commit Message 规范（中英双语，强制）

每条提交信息必须是中英双语，格式如下：

```
<type>: <中文一句话概述> / <English one-line summary>

[可选的正文，同样中英对照；每条要点一行]
```

- `type` 使用英文约定词：`feat` / `fix` / `docs` / `chore` / `refactor` / `test` / `perf` / `style`
- 主题行中文在前、英文在后，用 ` / ` 分隔；两边说同一件事；每边建议不超过 72 字符，不加句号
- 正文多条改动时逐行列出，每条中英对照；引用文件/模块名保持原样不翻译
- 禁止：只有中文或只有英文；`update code` / `修改代码` 这类无信息量主题；一次提交混合多个不相关改动

## 其它约定

- **分支**：功能开发在 `feature/<主题>` 分支，验证通过后合并回 `main`
- **验证**：提交前 `client/` 跑 `npm run lint`（须 0 error）与 `npm run build`，`server/` 跑 `node --check` 检查改动文件
- **环境**：Node.js 18+；MongoDB 可用 `./scripts/start.sh` 自动拉起（Colima + Docker）
- **启动**：`./scripts/start.sh` / `./scripts/stop.sh`（见 README）
- **命名**：仓库与项目名统一为 `HeiQiaoBa-ems`；前端自定义 CSS class 统一使用 `hqb-` 前缀
- **多语言**：界面文案全部走 i18n（`src/i18n/`），新增文案必须在 `dict.js` 的 zh/en 两边同时补 key；细则见 `I18N-GUIDE.md`
- **品牌**：界面/文案/邮件模板统一使用 `HeiQiaoBa EMS`，不要回退为上游标识
- **文档**：新增可选功能更新 README；影响部署的改动同步更新相关脚本与文档
