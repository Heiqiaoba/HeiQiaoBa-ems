/**
 * HeiQiaoBa 个人项目门户地址（独立的纯前端站点）。
 * EMS 的登录页与员工端顶栏通过它跳转到门户；门户再连向博客和其它项目。
 * 当前为占位地址，与你部署门户时的 Cloudflare Workers 命名一致；
 * 部署门户时若用了别的 name，只需改这一处，两处入口自动生效。
 */
export const PORTAL_URL = 'https://heiqiaoba-portal.a634086776.workers.dev';
