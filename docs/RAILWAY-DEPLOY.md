# Railway 免费试用额度部署指引（EMS）

> 目标：用 Railway 的免费试用额度（trial credit）部署 **HeiQiaoBa EMS**。
> 共 3 个服务：MongoDB 数据库 + 后端 API + 前端静态站。
> 全部使用 Railway 分配的免费 `*.railway.app` 子域名，平台自动 HTTPS。
>
> ⚠️ Railway 目前**没有永久免费层**，新账号有一次性的试用额度（约 $5）。
> 额度用完后按量计费；务必在 Railway 控制台开启用量上限提醒，用完及时删除项目。
> 若你需要永久免费，请改用「Fly.io 自托管」或「MongoDB Atlas M0 + 其他免费后端」方案。

## 架构

```
浏览器 ──HTTPS──> 前端 (client, *.railway.app)
                     │  VITE_EMPLOYEE_API = 后端域名
                     ▼
                  后端 (server, *.railway.app)
                     │  MONGODB_URI = MongoDB 内网地址
                     ▼
                  MongoDB (Railway 插件)
```

关键点：前端与后端是**两个不同域名**（跨站），项目已内置 `secure + SameSite=None` cookie，
只需在生产环境变量中设置 `NODE_ENV=production`、`CLIENT_URL` 与 `VITE_EMPLOYEE_API` 即可。

## 准备

- GitHub 账号（仓库已公开：`Heiqiaoba/HeiQiaoBa-ems`）
- Railway 账号：https://railway.app（用 GitHub 登录）
- 一张银行卡（Railway 试用需验证，不会扣费；用完记得删除项目）

## 步骤一：创建项目与 MongoDB

1. Railway 控制台 → **New Project** → **Empty Project**，命名 `heiqiaoba-ems`。
2. 在项目内 → **+ New** → **Database** → **Add MongoDB**。
   Railway 会自动创建 MongoDB 服务，并注入 `MONGODB_URI` 环境变量。
   记下这个连接串（也可在 MongoDB 服务的 **Variables** 页复制 `MONGODB_URI`）。

## 步骤二：部署后端

1. 项目内 → **+ New** → **GitHub Repo** → 选择 `HeiQiaoBa-ems`。
2. 进入刚创建的服务 → **Settings** → **Service Name** 改为 `ems-server`。
3. **Settings** → **Build** → 把 **Root Directory** 设为 `server`
   （Nixpacks 会读取 `server/nixpacks.toml`）。
4. **Variables** 页添加：

   | 变量 | 值 | 说明 |
   |---|---|---|
   | `NODE_ENV` | `production` | 启用跨站 cookie（`secure` + `SameSite=None`） |
   | `PORT` | `4000` | 后端监听端口（Railway 会注入动态端口，此处填 4000 也可，Railway 以注入值为准） |
   | `MONGODB_URI` | `${{Mongo.MONGODB_URI}}` | Railway 引用语法，指向上一步 MongoDB 服务的变量 |
   | `JWT_SECRET` | 见下方生成命令 | 至少 32 位 |
   | `CLIENT_URL` | `https://<前端域名>.railway.app` | 前端服务的公网域名，**最后再回填** |
   | `SMTP_HOST` 等 | 留空 | 不配 SMTP 时注册自动验证，方便试用 |

   生成 `JWT_SECRET`：

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

5. **Settings** → **Networking** → 点 **Generate Domain**，得到后端域名，
   例如 `https://ems-server-production-xxxx.up.railway.app`。记下它。

> `MONGODB_URI` 的 Railway 引用写法：在 Variables 页值栏输入 `${{Mongo.MONGODB_URI}}`
> （服务名按你在 Railway 里的实际名称调整，MongoDB 默认叫 `Mongo`）。

## 步骤三：部署前端

1. 同一项目内 → **+ New** → **GitHub Repo** → 再次选择 `HeiQiaoBa-ems`。
   （同一个仓库可以创建多个服务，各自用不同 Root Directory。）
2. 服务改名 `ems-client`。
3. **Settings** → **Build** → **Root Directory** 设为 `client`
   （Nixpacks 读取 `client/nixpacks.toml`，会执行 `npm run build` 再 `npm start`）。
4. **Variables** 页添加：

   | 变量 | 值 | 说明 |
   |---|---|---|
   | `VITE_EMPLOYEE_API` | `https://<后端域名>` | 步骤二记下的后端域名，**不要带末尾 `/`** |

5. **Settings** → **Networking** → **Generate Domain**，得到前端域名，
   例如 `https://ems-client-production-yyyy.up.railway.app`。

## 步骤四：回填 CORS

回到 **ems-server** 服务的 **Variables**，把 `CLIENT_URL` 改为步骤三得到的前端域名：

```
CLIENT_URL=https://ems-client-production-yyyy.up.railway.app
```

 Railway 会自动重启服务。至此前后端可跨站通信。

## 步骤五：验证

1. 打开前端域名 `https://ems-client-production-yyyy.up.railway.app`。
2. 访问后端健康检查：`https://<后端域名>/api/v1/health`
   应返回 `{"success":true,"status":"ok","db":"connected",...}`。
3. 进入 HR 注册页创建管理员账号（未配置 SMTP 时会自动完成验证）。
4. 登录、刷新页面，确认会话保持（验证 cookie 跨站生效）。

## 常见问题

- **登录后立即掉线 / 会话不保持**：确认后端 `NODE_ENV=production`（cookie 才会 `secure` +
  `SameSite=None`），且 `CLIENT_URL` 是**前端**域名、`VITE_EMPLOYEE_API` 是**后端**域名，两者不能填反。
- **CORS 报错**：`CLIENT_URL` 必须与浏览器地址栏的前端域名完全一致（含 `https://`，无末尾 `/`）。
- **构建失败**：确认 Root Directory 设置正确（后端 `server`、前端 `client`），Nixpacks 会自动识别 `nixpacks.toml`。
- **数据库连接失败**：确认 `MONGODB_URI` 引用正确；Railway MongoDB 只在同一项目内网可直连，
  不要用公网地址。
- **老账号无法登录**：数据库从旧版本迁移时需执行一次
  `npm run migrate:verify`（可在本地连 Railway MongoDB 跑一次）。

## 清理（停止计费）

试用额度用完后，在 Railway 项目页 → **Settings** → **Delete Project**，
或单独删除 MongoDB 服务即可停止产生费用。
