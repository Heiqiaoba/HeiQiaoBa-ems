# HeiQiaoBa EMS 前端

仓库：https://github.com/Heiqiaoba/HeiQiaoBa-ems （`client/` 目录）

React 18 + Vite 5 + Redux Toolkit + Tailwind + shadcn/ui 实现的员工管理系统前端。

## 启动

推荐在项目根目录一键启动（会同时拉起 MongoDB + 后端 + 前端）：

```bash
cd ..
./scripts/start.sh
```

单独启动前端：

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:5174（端口在 vite.config.js 中固定）
```

后端 API 地址由 `VITE_EMPLOYEE_API` 指定（默认 `http://localhost:4000`）。

## 目录

- `src/pages/` — 页面（Employees / HumanResources）
- `src/components/` — 通用组件与 shadcn/ui 组件
- `src/redux/` — store、slice、thunk、API 封装
- `src/routes/` — 路由与权限守卫
- `src/index.css` — 全局样式；**自定义 class 统一使用 `hqb-` 前缀**
