import { useState, useEffect, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useLocation } from "react-router-dom"
import LoadingBar from "react-top-loading-bar"
import { Verify_Email_Component } from "../../components/common/verify-email.jsx"
import { HandlePostEmployees, HandleGetEmployees } from "../../redux/Thunks/EmployeeThunk.js"
import { useI18n } from "../../i18n/index.jsx"

// 员工邮箱验证页：与 HR 验证页共用 OTP 组件，但走员工接口。
export const EmployeeVerifyEmail = () => {
    const { t } = useI18n()
    const EmployeeState = useSelector((state) => state.employeereducer)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const location = useLocation()
    const email = location.state?.email || ""
    const loadingbar = useRef(null)
    const [verificationcode, setverificationcode] = useState("")
    const [resent, setResent] = useState(false)

    const handleOTPsubmit = () => {
        loadingbar.current?.continuousStart()
        dispatch(HandlePostEmployees({ apiroute: "VERIFY_EMAIL", data: { verificationcode } }))
    }

    const handleResend = () => {
        if (!email) {
            setResent(false)
            return
        }
        dispatch(HandlePostEmployees({ apiroute: "RESEND_VERIFY_EMAIL", data: { email } }))
        setResent(true)
    }

    useEffect(() => {
        dispatch(HandleGetEmployees({ apiroute: "CHECK_VERIFY_EMAIL" }))
    }, [dispatch])

    // 验证成功后回到登录页重新登录（后端登录要求 isverified）
    useEffect(() => {
        if (EmployeeState.isVerified) {
            loadingbar.current?.complete()
            navigate("/auth/employee/login")
        }
    }, [EmployeeState.isVerified, navigate])

    return (
        <>
            <LoadingBar ref={loadingbar} />
            <Verify_Email_Component handleCodeValue={setverificationcode} value={verificationcode} handleOTPsubmit={handleOTPsubmit} />
            <div className="flex justify-center gap-4 mt-4">
                <button onClick={handleResend} className="text-blue-600 underline">
                    {t('auth.resendCode')}
                </button>
                {resent && <span className="text-green-600">{t('auth.resendOk')}</span>}
            </div>
        </>
    )
}
