# HeiQiaoBa EMS · 员工管理系统

仓库：https://github.com/Heiqiaoba/HeiQiaoBa-ems

**🌐 在线访问：https://heiqiaoba-ems.a634086776.workers.dev/**
**🚪 项目门户：https://heiqiaoba-portal.a634086776.workers.dev/**
**📓 个人博客：https://heiqiaoba-personal-site.a634086776.workers.dev/**

> 本项目已收录到独立的[项目门户](https://heiqiaoba-portal.a634086776.workers.dev/)（纯前端站点），登录页与入口页也保留了前往门户的入口，访客可在门户与项目间往返。

HeiQiaoBa 自主研发的员工管理系统（基于 MERN 技术栈）。覆盖 HR 与员工双端完整业务：员工/部门管理、薪资、考勤、请假审批、公告、招聘面试、审批请求、企业日历，以及员工自助办理（签到、请假、提交请求）。界面为现代 SaaS 风格，支持中英双语与只读游客体验账号。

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

- **双角色登录**：HR 管理员 / 员工，JWT 鉴权 + 路由守护 + 邮箱验证；另有 HR / 员工两类**只读游客体验账号**，登录页展示并可一键填入
- **HR 管理端**：仪表盘（16 项指标 + 薪资趋势 / 部门分布 / 考勤状态 / 招聘漏斗图表）、员工管理、部门管理（卡片网格 + 分页成员视图）、薪资、公告、请假审批、考勤、招聘与申请人、面试、审批请求、HR 档案、企业日历；各列表页支持搜索、状态筛选与 **Excel 导出**，业务记录均可增删改
- **员工自助端**：登录、邮箱验证、忘记/重置密码、个人仪表盘、4 个数据查看页（考勤/薪资/公告/请假），以及**自助办理**（签到、提交请假、提交审批请求）
- 修改密码（HR 与员工均可）：校验当前密码，成功后旧会话立即失效并需重新登录
- 邮件：验证、欢迎、找回密码、重置成功（通用 SMTP，可关闭）
  - 未配置 SMTP 时注册**自动完成验证**，本地开发开箱即用；配置 SMTP 后需邮箱 OTP 验证
- **中英双语（i18n）**：轻量无依赖方案；默认中文，语言选择持久化到 localStorage，界面一键切换
- **现代 SaaS UI**：统一设计系统（浅灰画布 + 白色卡片 + 柔和阴影 + indigo 主色），完整响应式适配移动端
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

- 本项目为 HeiQiaoBa 个人项目，界面、功能与安全机制均为自主实现；如需二次开发，请自行评估数据合规与安全配置。
- 生产部署前请务必设置强随机 `JWT_SECRET`、配置 SMTP、开启 HTTPS。
- **版权声明**：本项目代码公开仅供学习参考，未授予任何使用、修改或再分发许可，保留所有权利。如需使用请联系作者。
