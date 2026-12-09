import { SignIn } from "../../components/common/sign-in.jsx"
import { useSelector, useDispatch } from "react-redux"
import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import LoadingBar from 'react-top-loading-bar'
import { CommonStateHandler } from "../../utils/commonhandler.js"
import { HandleGetHumanResources, HandlePostHumanResources } from "../../redux/Thunks/HRThunk.js"
import { useI18n } from "../../i18n/index.jsx"

export const HRLogin = () => {
    const { t } = useI18n()
    const HRState = useSelector((state) => state.HRReducer)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const loadingbar = useRef(null)
    const [signinform, setsigninform] = useState({
        email: "",
        password: ""
    })

    const handlesigninform = (event) => {
        CommonStateHandler(signinform, setsigninform, event)
    }

    const handlesigninsubmit = (e) => {
        e.preventDefault();
        loadingbar.current.continuousStart();
        dispatch(HandlePostHumanResources({ apiroute: "LOGIN", data: signinform }))

    }

    if (HRState.error.status) {
        loadingbar.current.complete()
    }

    useEffect(() => {
        // 未验证邮箱：后端返回 requireVerify，跳转到验证页
        if (HRState.error?.content?.requireVerify) {
            loadingbar.current.complete()
            navigate("/auth/HR/verify-email")
            return
        }
        if (!HRState.isAuthenticated) {
            dispatch(HandleGetHumanResources({ apiroute: "CHECKLOGIN" }))
        }

        if (HRState.isAuthenticated) {
            loadingbar.current.complete()
            navigate("/HR/dashboard/dashboard-data")
        }
    }, [HRState.isAuthenticated, HRState.error?.content])


    return (
        <div>
            <div className="hqb-employee-login-content flex justify-center items-center h-[100vh]">
                <LoadingBar ref={loadingbar} />
                <SignIn image={"/assets/Employee-Welcome.jpg"} handlesigninform={handlesigninform} handlesigninsubmit={handlesigninsubmit} targetedstate={HRState} statevalue={signinform} redirectpath={"/auth/HR/forgot-password"} errorFallback={t('msg.invalidCredentials')} />
            </div>
        </div>
    )
}