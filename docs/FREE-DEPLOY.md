# 永久免费部署指引（EMS）

> 目标：**不绑信用卡、永久免费**部署 **HeiQiaoBa EMS**。
> 三个服务全部用免费层，平台自动 HTTPS，无需自己的域名和服务器：
>
> | 层 | 平台 | 免费性质 |
> |---|---|---|
> | 数据库 | MongoDB Atlas M0 | 永久免费 512 MB，免绑卡 |
> | 后端 | Render Free Web Service | 永久免费（闲置休眠，唤醒约 30~50 秒），免绑卡 |
> | 前端 | Vercel Hobby | 永久免费，免绑卡，自带 `*.vercel.app` 域名 |
>
> 代价：后端休眠导致首次访问慢；MongoDB M0 只有 512 MB；三个平台各有账号要注册。
> 个人试用 / 演示完全够用。

## 架构

```
浏览器 ──HTTPS──> Vercel 前端 (*.vercel.app)
                     │  VITE_EMPLOYEE_API = Render 后端域名
                     ▼
                  Render 后端 (*.onrender.com)
                     │  MONGODB_URI = Atlas M0 连接串
                     ▼
                  MongoDB Atlas M0（免费集群）
```

EMS 的 cookie 已内置生产跨站配置（`NODE_ENV=production` → `secure + SameSite=None`），
前后端不同域名可正常保持登录。

---

## 步骤一：MongoDB Atlas M0（免费数据库）

1. 注册 https://www.mongodb.com/cloud/atlas/register（可用 GitHub 账号，无需信用卡）。
2. 创建组织 / 项目（随便命名，如 `HeiQiaoBa`）。
3. **Create a Cluster** → 选择 **M0 Free**：
   - Provider 随意（AWS / Google / Azure），Region 选离你近的（如 AWS `Asia Pacific (Singapore)`）。
   - Cluster Name 随意，点 **Create**。约 1~3 分钟就绪。
4. **Database Access** → **Add New Database User**：
   - Authentication: **Password**
   - Username / Password：自己设置并记牢（密码要强随机）
   - Database User Privileges: **Read and write to any database**
   - 点 **Add User**。
5. **Network Access** → **Add IP Address**：
   - 选 **Allow Access from Anywhere**（`0.0.0.0/0`）。
   - ⚠️ 这是 Render 免费层所需（出口 IP 不固定）；生产环境建议改用固定 IP。
   - 备注填 `render` 便于识别。
6. 回到 **Database** → 点 **Connect** → **Connect your application**：
   - Driver: **Node.js**，Version 选默认。
   - 复制连接串，形如：
     ```
     mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```
   - 把 `<password>` 替换为步骤 4 的实际密码（URL 中特殊字符需 URL 编码）。
   - 在 `mongodb.net/` 后补上数据库名 `heiqiaoba_ems`，最终：
     ```
     mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/heiqiaoba_ems?retryWrites=true&w=majority
     ```
   - 这是后面 Render 要用的 `MONGODB_URI`。

## 步骤二：Render 部署后端

1. 注册 https://render.com（可用 GitHub 登录，免绑卡）。
2. 控制台 → **New +** → **Web Service** → 连接 GitHub 仓库 `HeiQiaoBa-ems`。
3. 配置：
   - **Name**：`heiqiaoba-ems-server`（将决定域名 `heiqiaoba-ems-server.onrender.com`）
   - **Region**：`Singapore`（离你近）
   - **Branch**：`main`
   - **Root Directory**：`server`
   - **Runtime**：`Node`
   - **Build Command**：`npm ci --omit=dev --no-audit --no-fund`
   - **Start Command**：`npm start`
   - **Instance Type**：**Free**
4. **Environment Variables** 添加：

   | 变量 | 值 | 说明 |
   |---|---|---|
   | `NODE_ENV` | `production` | 启用跨站 cookie（`secure` + `SameSite=None`） |
   | `MONGODB_URI` | 步骤一的连接串 | Atlas M0 地址 |
   | `JWT_SECRET` | 见下方命令生成 | **至少 32 位**，否则后端启动即退出 |
   | `CLIENT_URL` | `https://<你的Vercel域名>.vercel.app` | 前端域名，**步骤三后回填** |
   | `SMTP_HOST` 等 | 留空 | 不配 SMTP 时注册自动验证 |

   生成 `JWT_SECRET`：

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

   > 也可用仓库里的 `server/render.yaml` Blueprint 一键创建：
   > **New + → Blueprint → 选择仓库**，它会自动设置构建命令、
   > 生成 `JWT_SECRET`、健康检查路径，但 `MONGODB_URI` 和 `CLIENT_URL` 仍需手工填。

5. **Health Check Path** 填 `/api/v1/health`（Blueprint 已自动设置）。
6. 点 **Create Web Service**。等构建完成（约 2~5 分钟）。
7. 记下后端域名：`https://heiqiaoba-ems-server.onrender.com`。
8. 验证：浏览器打开 `https://heiqiaoba-ems-server.onrender.com/api/v1/health`，
   应返回 `db: "connected"`。

## 步骤三：Vercel 部署前端

1. 注册 https://vercel.com/signup（可用 GitHub 登录，免绑卡）。
2. 控制台 → **Add New... → Project** → 导入 GitHub 仓库 `HeiQiaoBa-ems`。
3. 配置：
   - **Framework Preset**：`Vite`（Vercel 自动识别）
   - **Root Directory**：点 **Edit** 选 `client`
   - **Build Command**：`npm run build`（默认）
   - **Output Directory**：`dist`（默认）
4. **Environment Variables** 添加：

   | 变量 | 值 | 说明 |
   |---|---|---|
   | `VITE_EMPLOYEE_API` | `https://heiqiaoba-ems-server.onrender.com` | 步骤二的后端域名，**不带末尾 `/`** |

5. 仓库内的 `client/vercel.json` 已配置好 SPA 路由回退，无需额外操作。
6. 点 **Deploy**。约 1~2 分钟完成，得到前端域名如
   `https://heiqiaoba-ems.vercel.app`。

## 步骤四：回填 CORS

回到 **Render 后端**的 **Environment Variables**，把 `CLIENT_URL` 设为步骤三的前端域名：

```
CLIENT_URL=https://heiqiaoba-ems.vercel.app
```

保存后 Render 会自动重启（约 1 分钟）。

## 步骤五：验证

1. 打开 Vercel 前端域名。
2. 进入 HR 注册页创建管理员账号（未配 SMTP 会自动完成验证）。
3. 登录 → 刷新页面，确认会话保持（验证跨站 cookie）。
4. 测试几个管理页，确认后端数据读写正常。

## 免费层的限制（务必了解）

- **后端休眠**：Render 免费服务闲置 15 分钟后休眠，首次访问要等 30~50 秒唤醒。
  唤醒期间页面可能显示加载失败，刷新一次即可。
  > 可用 cron-job.org 之类的免费定时器每 10 分钟 ping 一次 `/api/v1/health` 保持唤醒
  > （但注意这可能违反 Render 免费层条款，请自行判断）。
- **MongoDB 512 MB**：个人数据够用，别存大量图片。
- **网络白名单 `0.0.0.0/0`**：Atlas 允许任何 IP 连接，安全性略低；密码务必强随机。
- **冷启动连累前端**：后端休眠时前端首次加载数据会慢，属正常现象。

## 常见问题

- **登录后立即掉线**：确认 Render 后端 `NODE_ENV=production`（cookie 才会 `secure` +
  `SameSite=None`），且 `CLIENT_URL` 是 **Vercel 前端**域名。
- **CORS 报错**：`CLIENT_URL` 必须与浏览器地址栏域名完全一致（含 `https://`，无末尾 `/`）。
- **后端启动失败 / 立即退出**：检查 `JWT_SECRET` 是否 ≥32 位、`MONGODB_URI` 是否可连通。
- **刷新子路由 404**：确认 `client/vercel.json` 已提交并生效。
- **老账号无法登录**：旧库迁移需执行一次 `npm run migrate:verify`。

## 参考

- [MongoDB Atlas 免费层](https://www.mongodb.com/pricing)
- [Render 定价](https://render.com/pricing)
- [Vercel 定价](https://vercel.com/pricing)
