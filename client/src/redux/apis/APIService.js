/**
 * @deprecated 统一 API 客户端已迁移至 src/lib/apiClient.js。
 * 此文件保留为兼容门面：所有 apiService / api / ApiError 均来自同一实例，
 * 拦截器、错误处理与 401 处理策略集中在一处维护。
 */
export { apiService, api, apiClient, ApiError, setUnauthorizedHandler, setTokenProvider } from '../../lib/apiClient';
