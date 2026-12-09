# HeiQiaoBa EMS · 员工管理系统

仓库：https://github.com/Heiqiaoba/HeiQiaoBa-ems

私有化改造版员工管理系统（基于 MERN 技术栈）。保留原项目的全部业务功能，去除了原作者标识、演示账号和第三方邮件服务绑定，配置与品牌已改为本人所有。

## 目录

- `client/` — React 18 + Vite 5 + Redux Toolkit + React Router + Tailwind + shadcn/ui
- `server/` — Node.js + Express + MongoDB/Mongoose + JWT + Nodemailer
  - `server/docker/` — MongoDB Docker Compose 配置
  - `server/mail/` — 通用 SMTP 邮件发送与模板
- `scripts/` — 一键启停 / 备份脚本
- `AGENTS.md` — AI 协作规范（**commit 中英双语**为强制要求）

## 端口

| 服务 | 地址 |
|---|---|
| 前端 | http://localhost:5174 |
| 后端 | http://localhost:4000 |
| 健康检查 | http://localhost:4000/api/v1/health |
| MongoDB | localhost:27017 |

## 日常一键启动 / 关闭（本地开发）

```bash
./scripts/start.sh   # 一键启动：Colima → MongoDB → 后端 → 前端
./scripts/stop.sh    # 一键关闭：前端 + 后端 + MongoDB
```

`start.sh` 会检查 Docker 引擎（Colima）是否运行，没有就自动启动；重复执行安全。
`stop.sh` 默认保留 Colima（共享引擎，其他项目可能在用），彻底关闭可执行 `colima stop`。

## 首次启动

```bash
# 1. 生成环境变量
cp server/.env.example server/.env
cp client/.env.example client/.env
# 按注释填写 MONGODB_URI / JWT_SECRET（至少 32 位；SMTP 可留空）

# 2. 一键启动（脚本会自动安装依赖、拉起 MongoDB）
./scripts/start.sh
```

> 首次使用需通过 HR 注册页创建管理员账号。
> 也可使用本机 `mongod` 或 Docker 单独启动 MongoDB：
> `docker compose -f server/docker/docker-compose.yml up -d mongo`。

> **从旧版本升级**：本次改造给登录加了邮箱验证校验。若数据库中有改造前创建的账号（没有 `isverified` 字段），
> 需要先执行一次迁移，否则老账号无法登录：
> ```bash
> cd server && npm run migrate:verify
> ```
> 该命令把所有 `isverified !== true` 的账号标记为已验证（**会同时把尚未完成验证的新账号标记为已验证**，
> 请在确认没有必要保留待验证账号后执行）。

## 云端部署（永久免费，免信用卡）

使用 MongoDB Atlas M0 + Render 免费 Web Service + Vercel 免费托管部署，
三个平台均免绑信用卡、永久免费（后端闲置会休眠）。
详见 [`docs/FREE-DEPLOY.md`](docs/FREE-DEPLOY.md)。

> 另有一份 Railway 试用额度（约 $5，非永久免费）方案供参考：
> [`docs/RAILWAY-DEPLOY.md`](docs/RAILWAY-DEPLOY.md)。

## 备份

```bash
./scripts/backup.sh           # 默认输出到 ./backups/backup-<时间戳>.tar.gz
./scripts/backup.sh /path/to  # 指定输出目录
```

备份内容为 MongoDB 的 `heiqiaoba_ems` 库（`mongodump --archive`）。恢复方法见脚本头部注释。

## 功能

### 已实现（前端可用）

- 双角色登录：HR 管理员 / 员工，JWT 鉴权 + 路由守护 + 邮箱验证（未验证无法登录）
- HR 端：**员工管理**（增删改查、加入/移出部门）、**部门管理**（增删改、成员管理）、**仪表盘**（统计卡片 + 薪资余额图表 + 公告表格），以及侧边栏 8 个管理页：
  - 薪资 / 公告 / 请假审批（批准/拒绝）/ 考勤 / 招聘 / 面试 / 请求审批（批准/拒绝）/ HR 档案
- 员工端：登录、邮箱验证、忘记/重置密码、个人仪表盘，以及 4 个**只读**自助页：
  - 我的考勤 / 我的薪资 / 公司公告 / 我的请假（数据来自 `by-employee` 的关联记录）
- 修改密码（HR 与员工均可）：校验当前密码，成功后旧会话立即失效并需重新登录
- 邮件：验证、欢迎、找回密码、重置成功（通用 SMTP，可关闭）
  - 未配置 SMTP 时注册**自动完成验证**，本地开发开箱即用；配置 SMTP 后需邮箱 OTP 验证
- **中英双语（i18n）**：照搬个人博客的轻量方案，无额外依赖；语言选择持久化到 localStorage，首次访问按浏览器语言自动判断；页面右下角有语言切换按钮
- 一键启停、MongoDB 备份、CI 检查、退出登录

### 后端已提供接口、前端页面待开发

> 以下能力后端 API 已就绪，但前端暂未提供写操作页面（当前 HR 侧以只读列表 + 审批为主）：

- 薪资 / 公告 / 招聘 / 面试 / 企业日历 / Balance 的新增与编辑表单
- 员工端考勤签到、请假申请提交（当前员工端为只读展示）

## 邮箱验证说明

- 配置 `SMTP_HOST` 后：注册发送 6 位验证码（密码学安全随机生成，5 分钟有效），验证成功才能登录。
- 未配置 `SMTP_HOST`：注册时自动置 `isverified=true`，跳过验证，方便本地开发。
- 未验证用户登录失败时会下发一个**仅能访问验证接口的短期令牌**，用它完成 OTP 验证后再重新登录；该令牌无法访问任何业务接口。
- 忘记密码在未配置 SMTP 时会明确返回「邮件发送失败」，前端不再误报成功。
- 重置密码要求新密码至少 8 位；重置后该用户此前签发的所有 JWT 立即失效（tokenVersion 机制），需重新登录。
- tokenVersion 校验带进程内缓存（默认 TTL 5 分钟，可用 `TOKEN_VERSION_CACHE_TTL_MS` 调整）：鉴权命中缓存时不查库；改密/重置会主动更新缓存，因此旧会话仍立即失效，不依赖 TTL。多实例部署需换成 Redis 等共享缓存。
- 所有业务接口均按 `organizationID` 做组织隔离；员工只能修改/审批自己的考勤与请假记录。

## 技术栈

- 前端：React 18 + Vite 5 + Redux Toolkit + React Router + Tailwind + shadcn/ui
- 后端：Node.js + Express + MongoDB/Mongoose + JWT + Nodemailer

## 约定

- 项目/仓库命名：`HeiQiaoBa-ems`（GitHub：`Heiqiaoba/HeiQiaoBa-ems`），与个人博客 `HeiQiaoBa-personal-site` 风格一致。
- 前端自定义 CSS class 统一使用 `hqb-` 前缀（见 `client/src/index.css`）。
- 提交信息遵循 `AGENTS.md` 的中英双语规范。

## 说明

- 本项目为个人私有项目，不保留上游作者署名与外部链接；如需二次开发，请自行评估数据合规与安全配置。
- 生产部署前请务必设置强随机 `JWT_SECRET`、配置 SMTP、开启 HTTPS。
- **版权声明**：本项目代码公开仅供学习参考，未授予任何使用、修改或再分发许可，保留所有权利。如需使用请联系作者。
