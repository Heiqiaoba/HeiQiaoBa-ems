import { ErrorPopup } from "./error-popup"
import { Link } from "react-router-dom"
import { useEffect, useState } from "react"
import { useI18n } from "../../i18n/index.jsx"
import { apiService } from "../../redux/apis/APIService"

export const SignIn = ({ image, handlesigninform, handlesigninsubmit, targetedstate, statevalue, redirectpath, demoType }) => {
    const { t } = useI18n()
    // 只读体验账号（来自后端 /public-config，未配置则静默隐藏）
    const [demo, setDemo] = useState(null)

    useEffect(() => {
        if (!demoType) return
        let cancelled = false
        apiService.get("/api/v1/public-config")
            .then((res) => {
                if (cancelled) return
                setDemo(demoType === "HR" ? res.data?.demoHR : res.data?.demoEmployee)
            })
            .catch(() => { /* 公开配置不可用时静默忽略，不影响登录 */ })
        return () => { cancelled = true }
    }, [demoType])

    const fillDemo = () => {
        if (!demo) return
        handlesigninform({ target: { name: "email", value: demo.email } })
        handlesigninform({ target: { name: "password", value: demo.password } })
    }

    return (
        <>
            {targetedstate.error.status ? <ErrorPopup error={targetedstate.error.message} /> : null}
            {demo && (
                <div className="hqb-demo-account mx-auto my-3 max-w-sm rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-sm">
                    <p className="font-bold text-indigo-800">{t('login.demo.title')}</p>
                    <p className="text-indigo-700">{t('login.demo.desc')}</p>
                    <p className="my-1 break-all font-mono text-indigo-900">
                        {demo.email} / {demo.password}
                    </p>
                    <button type="button" onClick={fillDemo} className="hqb-btn-sm rounded bg-indigo-600 px-2 py-1 text-white hover:bg-indigo-700">
                        {t('login.demo.fill')}
                    </button>
                </div>
            )}
            <div className="flex min-h-full flex-1 min-[200px]:flex-col md:flex-row md:items-center justify-center px-6 py-12 lg:px-8 md:gap-5">

                <div className="sm:mx-auto sm:w-full sm:max-w-sm lg:mx-10">
                    <img
                        alt="HeiQiaoBa EMS"
                        src={image}
                        className="mx-auto h-auto w-auto"
                    />
                </div>
                <div className="my-5 sm:mx-auto sm:w-full sm:max-w-sm lg:mx-10">
                    <h2 className="mb-5 text-center text-2xl/9 font-bold tracking-tight text-gray-900">
                        {t('auth.signinToAccount')}
                    </h2>
                    <form className="space-y-6" onSubmit={handlesigninsubmit}>
                        <div>
                            <label htmlFor="email" className="block text-sm/6 font-medium text-gray-900">
                                {t('auth.emailAddress')}
                            </label>
                            <div className="mt-2">
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    value={statevalue.email}
                                    onChange={handlesigninform}
                                    className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2"
                                />
                            </div>
                        </div>

                        <div> 
                            <div className="flex items-center justify-between">
                                <label htmlFor="password" className="block text-sm/6 font-medium text-gray-900">
                                    {t('auth.password')}
                                </label>
                                <div className="text-sm">
                                    <Link to={redirectpath} className="font-semibold text-indigo-600 hover:text-indigo-500">
                                        {t('auth.forgotPassword')}
                                    </Link>
                                </div>
                            </div>
                            <div className="mt-2">
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    autoComplete="current-password"
                                    value={statevalue.password}
                                    onChange={handlesigninform}
                                    className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2"
                                />
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                            >
                                {t('auth.signin')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    )
}
