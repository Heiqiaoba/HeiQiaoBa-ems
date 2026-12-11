import { useState, useEffect, useRef } from "react"
import { SignIn } from "../../components/common/sign-in.jsx"
import { useDispatch, useSelector } from "react-redux"
import { HandlePostEmployees, HandleGetEmployees } from "../../redux/Thunks/EmployeeThunk.js"
import { PortalBadge } from "../../components/common/PortalBadge.jsx"
import LoadingBar from 'react-top-loading-bar'
import { useNavigate } from 'react-router-dom'
import { CommonStateHandler } from "../../utils/commonhandler.js"

export const EmployeeLogin = () => {

    const dispatch = useDispatch()
    const navigate = useNavigate()
    const loadingbar = useRef(null)
    // CHECKLOGIN 失败会生成新的 error.content 对象；用 ref 保证每次挂载只探测一次，
    // 避免"失败→重渲染→再探测"的无限循环。
    const checkLoginAttempted = useRef(false)
    const EmployeeState = useSelector((state) => state.employeereducer)
    const [signinform, set_signinform] = useState({
        email: "",
        password: "",
    })

    const handlesigninform = (event) => {
        CommonStateHandler(signinform, set_signinform, event)
    }

    const handlesigninsubmit = async (e) => {
        e.preventDefault();
        loadingbar.current?.continuousStart();
        dispatch(HandlePostEmployees({ apiroute: "LOGIN", data: signinform }))
    }


    const RedirectToDashbaord = () => {
        loadingbar.current?.complete()
        navigate("/auth/employee/employee-dashboard")
    }

    if (EmployeeState.error.status) {
        loadingbar.current?.complete()
    }

    useEffect(() => {
        // 未验证邮箱：后端返回 requireVerify，跳转到员工验证页
        if (EmployeeState.error?.content?.requireVerify) {
            loadingbar.current?.complete()
            navigate("/auth/employee/verify-email", { state: { email: signinform.email } })
            return
        }
        if (!EmployeeState.isAuthenticated && !checkLoginAttempted.current) {
            checkLoginAttempted.current = true
            dispatch(HandleGetEmployees({ apiroute: "CHECKELOGIN" }))
        }

        if (EmployeeState.isAuthenticated) {
            RedirectToDashbaord()
        }
    }, [EmployeeState.isAuthenticated, EmployeeState.error?.content])

    return (
        <div className="hqb-employee-login-container">
            <LoadingBar ref={loadingbar} />
            <div className="absolute left-4 top-4 z-10 sm:left-6 sm:top-6"><PortalBadge /></div>
            <div className="hqb-employee-login-content flex min-h-screen items-center justify-center">
                <SignIn image={"/assets/Employee-Welcome.jpg"} handlesigninform={handlesigninform} handlesigninsubmit={handlesigninsubmit} targetedstate={EmployeeState} statevalue={signinform} redirectpath={"/auth/employee/forgot-password"} demoType="employee" />
            </div>
        </div>
    )
}