import { Navigate } from "react-router-dom"
import { useSelector, useDispatch } from "react-redux"
import { useEffect, useRef, useState } from "react"
import { HandleGetEmployees } from "../redux/Thunks/EmployeeThunk"
import { Loading } from "../components/common/loading.jsx"

export const ProtectedRoutes = ({ children }) => {
    const { isAuthenticated } = useSelector((state) => state.employeereducer)
    const dispatch = useDispatch()
    const [checking, setChecking] = useState(true)
    const attempted = useRef(false)

    useEffect(() => {
        // 页面刷新/直接访问时 Redux 为空：先探测登录态，完成前保持加载态，避免误跳首页
        if (!attempted.current) {
            attempted.current = true
            dispatch(HandleGetEmployees({ apiroute: "CHECKELOGIN" }))
                .unwrap()
                .catch(() => {})
                .finally(() => setChecking(false))
        } else if (isAuthenticated) {
            setChecking(false)
        }
    }, [dispatch, isAuthenticated])

    if (checking) return <Loading />
    return isAuthenticated ? children : <Navigate to="/auth/employee/login" replace />
}
