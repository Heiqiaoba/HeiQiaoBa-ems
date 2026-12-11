import { Verify_Email_Component } from "../../components/common/verify-email.jsx"
import { useState, useEffect, useRef } from "react"
// import { SignIn } from "../../components/common/sign-in.jsx"
import { useDispatch, useSelector } from "react-redux"
import { HandlePostHumanResources, HandleGetHumanResources } from "../../redux/Thunks/HRThunk.js"
import LoadingBar from 'react-top-loading-bar'
import { useNavigate } from 'react-router-dom'
// import { CommonStateHandler } from "../../utils/commonhandler.js"
import { useI18n } from "../../i18n/index.jsx"

export const VerifyEmailPage = () => {
    const { t } = useI18n()
    const HRState = useSelector((state) => state.HRReducer)
    // const [errorpopup, seterrorpopup] = useState(false)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const loadingbar = useRef(null)
    const [verificationcode, setverificationcode] = useState("")

    const handleCodeValue = (value) => {
        setverificationcode(value)

    }

    const handleOTPsubmit = () => {
        loadingbar.current?.continuousStart();
        dispatch(HandlePostHumanResources({ apiroute: "VERIFY_EMAIL", data: { verificationcode: verificationcode } }))
    }

    useEffect(() => {
        if (!HRState.isVerified) {
            dispatch(HandleGetHumanResources({ apiroute: "CHECK_VERIFY_EMAIL" }))
        }

        if ((!HRState.isVerified) && (!HRState.isVerifiedEmailAvailable) && (HRState.error.content)) {
            navigate("/auth/HR/reset-email-validation")
        }

        if (HRState.isVerified) {
            loadingbar.current?.complete()
            navigate("/HR/dashboard/dashboard-data") 
        }
    }, [HRState.isVerified, HRState.isVerifiedEmailAvailable, HRState.error.content])


    return (
        <>
            <LoadingBar ref={loadingbar} />
            <Verify_Email_Component handleCodeValue={handleCodeValue} value={verificationcode} handleOTPsubmit={handleOTPsubmit} errorFallback={HRState.error?.message || t('msg.verifyRequired')} />
        </>
    )
}