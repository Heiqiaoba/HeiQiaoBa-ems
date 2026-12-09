// tokenVersion 内存缓存：避免每次鉴权都查 MongoDB。
//
// 设计：
// - 命中缓存且未过期 → 直接返回版本号，零 DB 查询。
// - miss / 过期 → 调用 loader 查库并回填。
// - 改密 / 重置密码成功后主动把缓存更新为新版本号（invalidate + set），
//   保证"旧 token 立即失效"的语义不变，且不依赖 TTL 到期。
// - TTL 仅作为兜底：即使漏掉主动更新，最多 TTL 后也会与数据库一致。
//
// 适用前提：单实例部署（个人项目 / 本机 / 单进程）。若将来多实例（pm2 cluster、多副本），
// 需换成 Redis 等共享缓存，否则实例间缓存不一致。
const DEFAULT_TTL_MS = Number(process.env.TOKEN_VERSION_CACHE_TTL_MS || 5 * 60 * 1000)

const cache = new Map() // key: "employee:<id>" / "hr:<id>" → { version, expiresAt }

const keyOf = (role, id) => `${role}:${String(id)}`

// 过期条目定期清理；unref 避免阻止进程退出
const sweeper = setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of cache) {
        if (entry.expiresAt <= now) cache.delete(key)
    }
}, Math.min(DEFAULT_TTL_MS, 60 * 1000))
if (typeof sweeper.unref === 'function') sweeper.unref()

// 读取版本号：命中缓存直接返回；否则用 loader 查库回填。
// loader 为 async () => version | null（null 表示用户不存在）。
export const getCachedTokenVersion = async (role, id, loader) => {
    const key = keyOf(role, id)
    const now = Date.now()
    const cached = cache.get(key)
    if (cached && cached.expiresAt > now) {
        return cached.version
    }
    const version = await loader()
    if (version !== null && version !== undefined) {
        cache.set(key, { version, expiresAt: now + DEFAULT_TTL_MS })
    } else {
        cache.delete(key)
    }
    return version
}

// 主动写入（登录签发 / 改密递增后调用），让缓存立刻反映最新版本号
export const setCachedTokenVersion = (role, id, version) => {
    cache.set(keyOf(role, id), {
        version: version ?? 0,
        expiresAt: Date.now() + DEFAULT_TTL_MS,
    })
}

// 主动失效（用户删除等场景）；下次鉴权会重新查库
export const invalidateTokenVersion = (role, id) => {
    cache.delete(keyOf(role, id))
}

// 测试/调试用
export const clearTokenVersionCache = () => cache.clear()
