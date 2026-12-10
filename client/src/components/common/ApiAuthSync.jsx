/**
 * API 401 / 会话失效事件总线接线组件（无 UI 输出）。
 *
 * 架构位置：挂载于 BrowserRouter 内，把 apiClient 的 401/gologin 回调
 * 与路由、Redux 认证状态打通；api 层只负责「报告失效」，本组件集中处理
 * 跳转与状态清理，避免每个业务请求各自写 401 逻辑。
 */
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setUnauthorizedHandler } from '@/lib/apiClient';

const PUBLIC_PATHS = ['/auth/employee/login', '/auth/HR/login', '/'];

export const ApiAuthSync = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const locationRef = useRef(location.pathname);
  locationRef.current = location.pathname;

  useEffect(() => {
    // 401 / gologin 回调：清掉两个认证 slice 的登录态，再跳对应登录页。
    // 用 plain action 直接重置 isAuthenticated，避免触发任何 thunk 重新探测。
    setUnauthorizedHandler(() => {
      dispatch({ type: 'employees/resetAuth' });
      dispatch({ type: 'HumanResources/resetAuth' });
      const path = locationRef.current;
      // 已在公开页（登录/首页）则不重复跳转，避免与 check-login 探测互相打架
      if (PUBLIC_PATHS.includes(path)) return;
      const target = path.startsWith('/HR') ? '/auth/HR/login' : '/auth/employee/login';
      navigate(target, { replace: true });
    });
    return () => setUnauthorizedHandler(undefined);
  }, [dispatch, navigate]);

  return null;
};
