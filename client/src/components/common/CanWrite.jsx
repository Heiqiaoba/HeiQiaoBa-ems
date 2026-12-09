// 写操作按钮容器：HR 只读游客（HR-Viewer）看不到任何写按钮。
// 真正的安全边界在后端 RoleAuthorization（游客写请求 403），这里只做体验层隐藏。
import { useSelector } from "react-redux"
import { isHRViewer } from "../../utils/role"

export const CanWrite = ({ children }) => {
    const role = useSelector((state) => state.HRReducer?.role)
    return isHRViewer(role) ? null : children
}
