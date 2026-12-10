/**
 * 后端唤醒监测（全局单例）：应对 Render 免费层休眠后的冷启动。
 *
 * 探测用原生 fetch，避免 health 探测失败被 api 拦截器当成 API 失败信号造成递归；
 * 状态通过 useSyncExternalStore 暴露给 React（本模块保持框架无关）。
 */
const PROBE_INTERVAL = 3_000;
const MAX_RETRIES = 30; // 约 90 秒，覆盖较慢的冷启动
const PROBE_TIMEOUT = 8_000;

class BackendWake {
  constructor() {
    this.state = 'idle'; // idle | checking | waking | ok | failed
    this.listeners = new Set();
    this.timer = undefined;
    this.retries = 0;
  }

  getState = () => this.state;

  subscribe = (fn) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  setState(next) {
    if (this.state === next) return;
    this.state = next;
    this.listeners.forEach((fn) => fn());
  }

  /** API 报 502/503/504 或网络/超时错误时调用，启动轮询探测 */
  notifyApiFailure() {
    if (this.timer) return; // 已在唤醒流程中
    this.setState('checking');
    this.retries = 0;
    this.poll();
  }

  async poll() {
    if (this.retries >= MAX_RETRIES) {
      this.setState('failed');
      this.timer = undefined;
      return;
    }
    this.retries += 1;
    this.setState('waking');
    let ok = false;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), PROBE_TIMEOUT);
      const apiBase = import.meta.env.VITE_EMPLOYEE_API ||
        (import.meta.env.DEV ? 'http://localhost:4000' : 'https://heiqiaoba-ems.onrender.com');
      const res = await fetch(`${apiBase}/api/v1/health`, {
        signal: controller.signal,
        cache: 'no-store',
      });
      clearTimeout(timeout);
      ok = res.ok;
    } catch {
      // 原生 fetch 失败继续轮询
    }
    if (ok) {
      this.setState('ok');
      this.timer = undefined;
      return;
    }
    this.timer = setTimeout(() => this.poll(), PROBE_INTERVAL);
  }
}

export const backendWake = new BackendWake();
