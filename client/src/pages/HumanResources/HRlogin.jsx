import { SignIn } from "../../components/common/sign-in.jsx"
import { useSelector, useDispatch } from "react-redux"
import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import LoadingBar from 'react-top-loading-bar'
import { CommonStateHandler } from "../../utils/commonhandler.js"
import { HandleGetHumanResources, HandlePostHumanResources } from "../../redux/Thunks/HRThunk.js"
import { PortalBadge } from "../../components/common/PortalBadge.jsx"
import { useI18n } from "../../i18n/index.jsx"

export const HRLogin = () => {
    const { t } = useI18n()
    const HRState = useSelector((state) => state.HRReducer)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const loadingbar = useRef(null)
    // CHECKLOGIN 每次失败都会生成新的 error.content 对象；用 ref 保证每次挂载只探测一次，
    // 避免把该对象放进依赖数组导致"失败→重渲染→再探测"的无限循环。
    const checkLoginAttempted = useRef(false)
    const [signinform, setsigninform] = useState({
        email: "",
        password: ""
    })

    const handlesigninform = (event) => {
        CommonStateHandler(signinform, setsigninform, event)
    }

    const handlesigninsubmit = (e) => {
        e.preventDefault();
        loadingbar.current?.continuousStart();
        dispatch(HandlePostHumanResources({ apiroute: "LOGIN", data: signinform }))

    }

    if (HRState.error.status) {
        loadingbar.current?.complete()
    }

    useEffect(() => {
        // 未验证邮箱：后端返回 requireVerify，跳转到验证页
        if (HRState.error?.content?.requireVerify) {
            loadingbar.current?.complete()
            navigate("/auth/HR/verify-email")
            return
        }
        if (!HRState.isAuthenticated && !checkLoginAttempted.current) {
            checkLoginAttempted.current = true
            dispatch(HandleGetHumanResources({ apiroute: "CHECKLOGIN" }))
        }

        if (HRState.isAuthenticated) {
            loadingbar.current?.complete()
            navigate("/HR/dashboard/dashboard-data")
        }
    }, [HRState.isAuthenticated, HRState.error?.content, navigate])


    return (
        <div className="relative">
            <div className="absolute left-4 top-4 z-10 sm:left-6 sm:top-6"><PortalBadge /></div>
            <div className="hqb-employee-login-content flex min-h-screen items-center justify-center">
                <LoadingBar ref={loadingbar} />
                <SignIn image={"/assets/Employee-Welcome.jpg"} handlesigninform={handlesigninform} handlesigninsubmit={handlesigninsubmit} targetedstate={HRState} statevalue={signinform} redirectpath={"/auth/HR/forgot-password"} errorFallback={t('msg.invalidCredentials')} demoType="HR" />
            </div>
        </div>
    )
}