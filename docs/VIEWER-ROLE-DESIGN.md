# EMS 只读游客账户改造方案（待确认）

> 目标：参考个人博客的「只读体验账号」，在 EMS 中增加 **HR 游客** 与 **员工游客** 两类只读账号。
> 游客可以登录、浏览所有页面，但**不能做任何写操作**（增删改审批全部拒绝）。
> 登录页展示游客账号密码并提供「一键填入」。
>
> 状态：**方案阶段，尚未实施**。确认后再动手。

## 一、现状结论（为什么方案可以很轻）

调研代码后的三个关键事实：

1. **后端安全边界天然存在**：所有 HR 写接口（共 55 个 POST/PATCH/DELETE）都挂了
   `VerifyhHRToken + RoleAuthorization("HR-Admin")`。只要游客的 role 不是 `HR-Admin`，
   写请求会被 `RoleAuthorization` 直接 403 拒绝。→ **后端 55 个接口一个都不用改**。
2. **员工端本身就是只读**：员工端没有"修改业务数据"的写接口，只有认证相关接口
   （登录/验证/找回密码）。员工游客与普通员工看到的功能完全一样。→ **员工游客几乎零改动**。
3. **角色写在 JWT 里并自动传递**：登录时 `GenerateJwtTokenAndSetCookiesHR/Employee`
   把 `HR.role` / `Employee.role` 签进 token，`VerifyhHRToken` 解析出 `req.Role`。
   → 只要游客账号的 `role` 字段是专属值，鉴权链路自动生效。

## 二、角色设计

沿用现有 enum，各加一个值（不改库表结构，只放宽枚举）：

| 账号 | 集合 | role 值 | 权限 |
|---|---|---|---|
| HR 管理员 | `humanresources` | `HR-Admin`（现有） | 全部 |
| **HR 游客** | `humanresources` | `HR-Viewer`（新增） | 所有页面只读，所有写接口 403 |
| 普通员工 | `employees` | `Employee`（现有） | 员工端只读 |
| **员工游客** | `employees` | `Employee-Viewer`（新增） | 同普通员工（员工端本就只读） |

不引入权限码表、不建角色管理 UI —— 本需求只是「只读」，无需完整 RBAC。

## 三、后端改动（很小）

1. `server/models/HR.model.js`、`server/models/Employee.model.js`：
   role 的 `enum` 增加 `"HR-Viewer"` / `"Employee-Viewer"`。
2. `server/routes/PublicConfig.route.js`（新增）：`GET /api/v1/public-config`
   - 只返回可公开的非敏感配置：`{ demoHR: {email,password}, demoEmployee: {email,password} }`
   - 账号密码来自 `server/.env` 的 `DEMO_HR_EMAIL/DEMO_HR_PASSWORD/DEMO_EMPLOYEE_EMAIL/DEMO_EMPLOYEE_PASSWORD`
   - 与博客一致：未配置则字段为 null，前端静默隐藏
   - 在 `server/index.js` 挂载该路由
3. `HandleHRLogin` / `HandleHRCheck` / `HandleEmployeeLogin` / `HandleEmployeeCheck`
   的响应增加 `role` 字段，供前端判定（4 处）。
4. 游客账号本身由 seed 脚本写入数据库（见第五节）。

> 不需要改任何业务 controller 或现有路由守卫。

## 四、前端改动（核心是"藏按钮"）

1. **前端如何知道当前角色**（现状：登录与 check-login 响应都**不带** role，需补）：
   - 后端小改：`HandleHRLogin` / `HandleHRCheck` / `HandleEmployeeLogin` / `HandleEmployeeCheck`
     的响应 JSON 增加 `role: HR.role / employee.role`（4 处各加一个字段）。
   - Redux reducer 把 `action.payload.role` 存进 `HRState.role` / `EmployeeState.role`。
   - 新增 `client/src/utils/role.js`：`isHRViewer()` / `isViewer()` 纯函数，读 state.role。

2. **登录页展示游客账号**（`client/src/components/common/sign-in.jsx`）
   - HR 登录页和员工登录页各拉取 `/api/v1/public-config`，展示游客账号卡片 +
     「一键填入」按钮（博客同款体验）。
   - 文案走 i18n（`dict.js` zh/en 补 key）。

3. **HR 端隐藏写按钮**：约 13 个页面/组件里的创建、编辑、删除、审批按钮，游客登录后隐藏。
   - 典型位置：`HRdashbaord.jsx` 侧边栏之外的所有操作按钮、
     `dialogboxes.jsx`（创建/删除对话框）、各 `Dashboard Childs/*Page.jsx` 的审批按钮。
   - 处理方式：统一包一层 `CanWrite`（游客返回 null），或各按钮加 `!isViewer &&`。
   - 路由**不用改**：游客能进所有 HR 页面。

4. **员工端**：无需改（本来只读）。

## 五、账号创建（seed 脚本）

扩展 `server/scripts/seed-mock.js`（或新增 `seed-viewers.js`）：
- 在 `humanresources` 建 HR 游客：`role: "HR-Viewer"`, `isverified: true`, 归属 HeiQiaoBa 组织
- 在 `employees` 建员工游客：`role: "Employee-Viewer"`, `isverified: true`, 挂到某部门
- 密码 bcrypt hash，与现有账号一致
- 账号密码同时写入 `server/.env` 供 public-config 读取（.env 不入库）

## 六、验证清单

- [ ] HR 游客登录后能进所有 HR 页面，看到数据
- [ ] HR 游客点击隐藏按钮不可见；直接调写接口返回 403
- [ ] 员工游客登录后四个只读页有数据
- [ ] 管理员账号行为不受影响
- [ ] 切换中英文，游客账号卡片文案正常
- [ ] 前端 lint/build、后端语法检查通过

## 七、工作量与风险

| 项 | 估计 |
|---|---|
| 后端 | 4 个文件（2 model + 1 新路由 + index 挂载 + 4 处响应加 role 字段） |
| 前端 | 约 15 个文件（role 工具 + 登录页 + 13 个按钮隐藏 + dict） |
| seed | 1 个脚本扩展 |
| 风险 | 低——所有写接口已有 403 守卫，最坏情况是某按钮没藏住，点了报 403 但数据不会被改 |

## 八、与博客方案的差异（为什么不照搬全套）

博客是 **Postgres + Better Auth + 单用户表**，role 字段挂在 `user` 表，配合
`roles/permissions/role_permissions` 三张表和 18 个权限码，前端 `usePermissions()` + `<Can>`。
EMS 是 **MongoDB + 双用户体系**，直接搬那套需要统一用户表，改动面大得多。
本方案只实现你需要的「只读游客」，用现有 token role + 现有守卫即可，是性价比最高的路径。
