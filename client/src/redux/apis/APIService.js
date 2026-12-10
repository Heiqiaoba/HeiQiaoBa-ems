import axios from 'axios';

// 后端地址优先级：构建时环境变量 > 本地开发默认 localhost > 生产默认 Render 云端地址。
// 这样 Cloudflare 构建时即使没配 VITE_EMPLOYEE_API，也能正确连到生产后端。
const defaultBaseURL = import.meta.env.DEV
  ? 'http://localhost:4000'
  : 'https://heiqiaoba-ems.onrender.com';

export const apiService = axios.create({
  baseURL: import.meta.env.VITE_EMPLOYEE_API || defaultBaseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});
