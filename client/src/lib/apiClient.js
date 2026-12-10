/**
 * 统一 API 客户端（前端数据访问层的底座）。
 *
 * 职责：
 * - 创建唯一配置的 axios 实例（baseURL、超时、Cookie 凭据）；
 * - 请求拦截：注入 X-Request-ID 追踪头与可选 Bearer token；
 * - 响应拦截：把 HTTP / 网络 / 超时 / 取消等各种错误归一化为 ApiError；
 * - 401/gologin 通过外部注入的处理器上抛，由 ApiAuthSync 集中处理跳转，
 *   避免每个业务请求各自处理会话失效。
 *
 * 架构位置：供业务 thunk / 组件直接复用；业务层只面对 api 方法与 ApiError，
 * 不接触 axios 细节。原 apiService 保留为别名，兼容历史调用方。
 */
import axios from 'axios';
import { backendWake } from './backendWake';

/** 归一化后的 API 错误：业务侧只需处理这一种类型。 */
export class ApiError extends Error {
  constructor(init) {
    super(init.message);
    this.name = 'ApiError';
    this.code = init.code ?? 'UNKNOWN';
    this.status = init.status;
    this.requestId = init.requestId;
    this.details = init.details;
    // 兼容旧调用方读取 error.response.status / error.response.data
    this.response = init.status
      ? { status: init.status, data: init.details?.body ?? { success: false, message: init.message } }
      : undefined;
  }
}

/** 401 / 会话失效处理器插槽，由 ApiAuthSync 注入 */
let onUnauthorized;
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

/** Bearer token 提供器扩展点（当前认证走 HttpOnly Cookie，默认不注入） */
let tokenProvider;
export function setTokenProvider(provider) {
  tokenProvider = provider;
}

const defaultBaseURL = import.meta.env.DEV
  ? 'http://localhost:4000'
  : 'https://heiqiaoba-ems.onrender.com';

const instance = axios.create({
  baseURL: import.meta.env.VITE_EMPLOYEE_API || defaultBaseURL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// 请求拦截：唯一 X-Request-ID 便于与后端日志串联；可选 Bearer token
instance.interceptors.request.use((config) => {
  const token = tokenProvider?.();
  if (token && !config.headers.has('Authorization')) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  if (!config.headers.has('X-Request-ID')) {
    config.headers.set('X-Request-ID', crypto.randomUUID());
  }
  return config;
});

// 响应拦截：成功直接放行；失败归一化为 ApiError 并按需触发会话处理
instance.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response) {
      const { status, data, headers } = err.response;
      const body = data ?? {};
      // 只有后端没起来（502/503/504）才触发唤醒探测
      if (status === 502 || status === 503 || status === 504) backendWake.notifyApiFailure();
      const error = new ApiError({
        status,
        code: body.code ?? 'HTTP_ERROR',
        message: body.message ?? `请求失败 (${status})`,
        requestId: headers?.['x-request-id'],
        details: body,
      });
      // 会话失效：401 或后端显式 gologin 标记（403 停用/未验证等也带此标记）
      if (status === 401 || body.gologin) onUnauthorized?.({ status, body });
      return Promise.reject(error);
    }
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      backendWake.notifyApiFailure();
      return Promise.reject(new ApiError({ code: 'TIMEOUT', message: '请求超时，请稍后重试' }));
    }
    if (axios.isCancel(err)) {
      return Promise.reject(new ApiError({ code: 'CANCELLED', message: '请求已取消' }));
    }
    backendWake.notifyApiFailure();
    return Promise.reject(new ApiError({ code: 'NETWORK', message: err.message || '网络连接失败' }));
  },
);

/** 类型化 API 客户端：方法直接返回响应体，调用方无需手动解 res.data */
export const api = {
  get(url, config) {
    return instance.get(url, config).then((res) => res.data);
  },
  post(url, body, config) {
    return instance.post(url, body, config).then((res) => res.data);
  },
  patch(url, body, config) {
    return instance.patch(url, body, config).then((res) => res.data);
  },
  put(url, body, config) {
    return instance.put(url, body, config).then((res) => res.data);
  },
  delete(url, config) {
    return instance.delete(url, config).then((res) => res.data);
  },
};

/** 暴露原始 axios 实例，供文件下载、进度监听等底层场景使用 */
export const apiClient = instance;

/**
 * 兼容别名：历史代码 `apiService.get(...)` 取的是 axios 响应对象（.data），
 * 所以这里保留原始实例语义，保证 30 处调用方无需改动。
 */
export const apiService = instance;
