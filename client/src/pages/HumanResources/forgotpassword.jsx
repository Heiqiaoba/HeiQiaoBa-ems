import { useState, useEffect, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import LoadingBar from 'react-top-loading-bar'
import { useNavigate } from 'react-router-dom'
import { ForgotPassowrd } from "../../components/common/forgot-password.jsx"
import { HandlePostHumanResources } from "../../redux/Thunks/HRThunk.js"
import { useI18n } from "../../i18n/index.jsx"

export const HRForgotPasswordPage = () => {
    const { t } = useI18n()
    const HRstate = useSelector((state) => state.HRReducer)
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
        dispatch(HandlePostHumanResources({ apiroute: "FORGOT_PASSWORD", data: forgotpassowrdform }))
    }

    if (HRstate.error.status) {
        loadingbar.current?.complete()
    }

    useEffect(() => {
        // 仅在邮件真正发出时才跳转确认页
        if (HRstate.data?.emailSent === true) {
            loadingbar.current?.complete()
            navigate("/auth/HR/reset-email-confirmation")
        }
        if (HRstate.data?.emailSent === false) {
            loadingbar.current?.complete()
        }
    }, [HRstate.data])



    return (

        <div className="hqb-employee-login-container">
            <LoadingBar ref={loadingbar} />
            <div className="hqb-employee-login-content flex min-h-screen items-center justify-center">
                <ForgotPassowrd handleforgotpasswordsubmit={handleforgotpasswordsubmit} handlesforgotpasswordform={handlesforgotpasswordform} targetState={HRstate} redirectpath={"/auth/HR/login"} errorFallback={HRstate.error?.message || t('msg.emailSendFailed')} />
            </div>
        </div>

    )
}