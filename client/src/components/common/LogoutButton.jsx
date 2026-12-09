import { apiService } from "../../redux/apis/APIService"
import { APIsEndPoints, HREndPoints } from "../../redux/apis/APIsEndpoints"
import { useI18n } from "../../i18n/index.jsx"

// 退出登录按钮：调用后端 logout 清 Cookie，然后回到入口页并刷新 Redux 状态。
export const LogoutButton = ({ role = "HR" }) => {
    const { t } = useI18n()
    const handleLogout = async () => {
        try {
            const endpoint = role === "HR" ? HREndPoints.LOGOUT : APIsEndPoints.LOGOUT
            await apiService.post(endpoint, {}, { withCredentials: true })
        } catch (error) {
            // 即使请求失败也清理本地状态
            console.error("退出登录请求失败", error.message)
        }
        // 刷新页面可彻底重置 Redux 内存状态
        window.location.href = "/"
    }

    return (
        <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
        >
            {t('auth.signout')}
        </button>
    )
}
