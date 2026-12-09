import { HandleGetHumanResources } from "../redux/Thunks/HRThunk.js"
import { useDispatch, useSelector } from "react-redux"
import { useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { Loading } from "../components/common/loading.jsx"

export const HRProtectedRoutes = ({ children }) => {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const HRState = useSelector((state) => state.HRReducer)
    // 防止 CHECK_VERIFY_EMAIL 在"未验证"账号上反复触发（未验证时 isVerified 一直为 false）
    const verifyChecked = useRef(false)
    const checkLoginAttempted = useRef(false)

    useEffect(() => {
        // 未登录：探测登录态（每次挂载只探测一次）
        if (!HRState.isAuthenticated && !HRState.error.content && !checkLoginAttempted.current) {
            checkLoginAttempted.current = true
            dispatch(HandleGetHumanResources({ apiroute: "CHECKLOGIN" }))
        }

        // 已登录但尚未拿到验证态：查询邮箱验证状态（只查一次）。
        // 原实现的条件要求 isAuthenticated/isAuthourized 也为 false，登录成功后永远不会触发，
        // 导致 isVerified 一直是 false、页面渲染 null（空白页）。
        if (HRState.isAuthenticated && !HRState.isVerified && !verifyChecked.current) {
            verifyChecked.current = true
            dispatch(HandleGetHumanResources({ apiroute: "CHECK_VERIFY_EMAIL" }))
        }

        if (HRState.isAuthenticated && HRState.isAuthourized && !HRState.isVerified && HRState.error.content) {
            navigate("/auth/HR/reset-email-validation")
        }

        if (!HRState.isAuthenticated && !HRState.isAuthourized && !HRState.isVerified && HRState.error.content) {
            navigate("/auth/HR/signup")
        }
    }, [HRState.isAuthenticated, HRState.isAuthourized, HRState.isVerified, HRState.error.content, dispatch, navigate])

    if (HRState.isLoading) {
        return (
            <Loading />
        )
    }

    return (
        (HRState.isAuthenticated && HRState.isAuthourized && HRState.isVerified) ? children : null
    )
}