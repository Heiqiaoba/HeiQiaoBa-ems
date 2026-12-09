import { useCallback, useEffect, useRef, useState } from "react"
import { apiService } from "../../../redux/apis/APIService.js"

/**
 * 通用列表数据获取 hook（HR 各管理页使用）。
 * - 使用 apiService 直接 GET，携带 withCredentials: true
 * - 统一处理 loading / error / data 三态
 * - 401 跳转到 /auth/HR/login
 * - normalize 可将后端的 data（数组或对象）转换为数组
 */
export const useFetchList = (url, normalize) => {
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [refreshKey, setRefreshKey] = useState(0)
    const normalizeRef = useRef(normalize)
    normalizeRef.current = normalize

    const refetch = useCallback(() => setRefreshKey((key) => key + 1), [])

    useEffect(() => {
        let active = true
        setLoading(true)
        setError("")

        apiService.get(url, { withCredentials: true })
            .then((response) => {
                if (!active) return
                const payload = response?.data
                const raw = payload?.data
                let list = raw
                if (normalizeRef.current) {
                    list = normalizeRef.current(raw)
                } else if (!Array.isArray(raw)) {
                    list = []
                }
                setData(Array.isArray(list) ? list : [])
            })
            .catch((err) => {
                if (!active) return
                if (err?.response?.status === 401) {
                    window.location.href = "/auth/HR/login"
                    return
                }
                setError(err?.response?.data?.message || err?.message || "加载失败")
            })
            .finally(() => {
                if (active) setLoading(false)
            })

        return () => { active = false }
    }, [url, refreshKey])

    return { data, loading, error, refetch }
}
