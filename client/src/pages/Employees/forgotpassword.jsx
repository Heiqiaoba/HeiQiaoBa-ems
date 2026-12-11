import { useState, useEffect, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import LoadingBar from 'react-top-loading-bar'
import { useNavigate } from 'react-router-dom'
import { ForgotPassowrd } from "../../components/common/forgot-password.jsx"
import { HandlePostEmployees } from "../../redux/Thunks/EmployeeThunk.js"
export const ForgotPassword = () => {

    const EmplyoeeState = useSelector((state) => state.employeereducer)
    const loadingbar = useRef(null)
    const [forgotpassowrdform, setforgotpassowrdform] = useState({ email: "" })
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const handlesforgotpasswordform = (e) => {
        setforgotpassowrdform({ ...forgotpassowrdform, [e.target.name]: e.target.value })
    }

    const handleforgotpasswordsubmit = (e) => {
        e.preventDefault();
        loadingbar.current?.continuousStart();
        dispatch(HandlePostEmployees({ apiroute: "FORGOT_PASSWORD", data: forgotpassowrdform }))
    }

    if ((!EmplyoeeState.isLoading) && (EmplyoeeState.error.status)) { 
        loadingbar.current?.complete()
    }

    useEffect(() => {
        // 仅在邮件真正发出时才跳转确认页；失败时留在当前页由 ForgotPassowrd 显示错误
        if (EmplyoeeState.data?.emailSent === true) {
            loadingbar.current?.complete()
            navigate("/auth/employee/reset-email-confirmation")
        }
        if (EmplyoeeState.data?.emailSent === false) {
            loadingbar.current?.complete()
        }
    }, [EmplyoeeState.data])

    return (
        <div className="hqb-employee-login-container">
            <LoadingBar ref={loadingbar} />
            <div className="hqb-employee-login-content flex min-h-screen items-center justify-center">
                <ForgotPassowrd handleforgotpasswordsubmit={handleforgotpasswordsubmit} handlesforgotpasswordform={handlesforgotpasswordform} targetState={EmplyoeeState} redirectpath={"/auth/employee/login"}/>
            </div>
        </div>
    )
}