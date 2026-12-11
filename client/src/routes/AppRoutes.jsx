import { createBrowserRouter, Outlet } from "react-router-dom";
import { EmployeeRoutes } from "./employeeroutes.jsx"
import { HRRoutes } from "./HRroutes.jsx";
import { ApiAuthSync } from "../components/common/ApiAuthSync.jsx";
import { PortalBadge } from "../components/common/PortalBadge.jsx";

// 无路径布局路由：让 ApiAuthSync 位于 Router 内部，
// 从而安全使用 useNavigate/useLocation（其 401 回调需要这两个 hook）。
// PortalBadge 放在文档流顶栏（非 fixed），不覆盖各页面原有内容。
const RootLayout = () => (
    <>
        <ApiAuthSync />
        <div className="hqb-portal-topbar px-4 pt-2 sm:px-6 sm:pt-3">
            <PortalBadge />
        </div>
        <Outlet />
    </>
);

export const router = createBrowserRouter([
    {
        element: <RootLayout />,
        children: [
            ...EmployeeRoutes,
            ...HRRoutes,
        ],
    },
],
    {
        future: {
            v7_relativeSplatPath: true,
            v7_fetcherPersist: true,
            v7_normalizeFormMethod: true,
            v7_partialHydration: true,
            v7_skipActionStatusRevalidation: true,
            v7_startTransition: true,
            v7_skipActionErrorRevalidation: true,
        }
    }
)