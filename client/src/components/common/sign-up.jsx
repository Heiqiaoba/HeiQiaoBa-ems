import { ErrorPopup } from "./error-popup"
import { useSelector } from "react-redux"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { useI18n } from "../../i18n/index.jsx"


export const SignUP = ({ handlesignupform, handlesubmitform, stateformdata, errorpopup }) => {
    const { t } = useI18n()
    const employeestate = useSelector((state) => state.HRReducer)
    return (
        <>
            {employeestate.error.status ? <ErrorPopup error={employeestate.error.message} /> : null}
            {errorpopup ? <ErrorPopup error={t('auth.passwordNoMatch')} /> : null}
            <div className="hqb-HR-form-content justify-center items-center min-[250px]:w-[90%] 2xl:w-[80%] grid grid-cols-1 min-[900px]:grid-cols-2 mx-auto">

                <div className="hqb-form-img mx-auto">
                    <img src="/assets/Employee-Welcome.jpg" alt="HeiQiaoBa EMS" className=" min-[250px]:max-w-[15rem] min-[600px]:max-w-sm min-[900px]:max-w-sm 2xl:max-w-md" />
                </div>

                {/* <div className="hqb-form-content flex flex-col gap-6 sm:justify-center min-[250px]:items-center sm:items-center md:items-start md:justify-normal">

                        <div className="hqb-form-heading my-3">
                            <h1 className="text-4xl text-purple-700 font-bold">{t("auth.signup")} HR</h1>
                        </div>

                        <div className="hqb-form-content flex gap-8 min-[250px]:flex-col sm:flex-row">

                            <div className="hqb-form-section-first min-[250px]:w-[80vw] sm:w-[30vw] md:w-[20vw] flex flex-col gap-5 sm:text-sm lg:text-md xl:text-lg">

                                <div className="hqb-form-field">
                                    <label htmlFor="firstname" className="block font-medium text-gray-900">
                                        First Name
                                    </label>
                                    <div className="mt-2">
                                        <input
                                            id="firstname"
                                            name="firstname"
                                            type="text"
                                            required
                                            autoComplete="text"
                                            value={stateformdata.firstname}
                                            onChange={handlesignupform}
                                            className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2"
                                        />
                                    </div>
                                </div>

                                <div className="hqb-form-field">
                                    <label htmlFor="lastname" className="block font-medium text-gray-900">
                                        Last Name
                                    </label>
                                    <div className="mt-2">
                                        <input
                                            id="lastname"
                                            name="lastname"
                                            type="text"
                                            required
                                            autoComplete="text"
                                            value={stateformdata.lastname}
                                            onChange={handlesignupform}
                                            className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2"
                                        />
                                    </div>
                                </div>

                                <div className="hqb-form-field">
                                    <label htmlFor="contactnumber" className="block font-medium text-gray-900">
                                        Contact Number
                                    </label>
                                    <div className="mt-2">
                                        <input
                                            id="contactnumber"
                                            name="contactnumber"
                                            type="number"
                                            required
                                            autoComplete="number"
                                            onChange={handlesignupform}
                                            value={stateformdata.contactnumber}
                                            className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="hqb-form-section-second sm:w-[30vw] md:w-[20vw] flex flex-col gap-5 sm:text-sm lg:text-md xl:text-lg">

                                <div className="hqb-form-field">
                                    <label htmlFor="email" className="block font-medium text-gray-900">
                                        Email
                                    </label>
                                    <div className="mt-2">
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            required
                                            autoComplete="email"
                                            value={stateformdata.email}
                                            onChange={handlesignupform}
                                            className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2"
                                        />
                                    </div>
                                </div>

                                <div className="hqb-form-field">
                                    <label htmlFor="password" className="block font-medium text-gray-900">
                                        Password
                                    </label>
                                    <div className="mt-2">
                                        <input
                                            id="password"
                                            name="password"
                                            type="password"
                                            required
                                            autoComplete="new-password"
                                            value={stateformdata.password}
                                            onChange={handlesignupform}
                                            className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2"
                                        />
                                    </div>
                                </div>

                                <div className="hqb-form-field">
                                    <label htmlFor="textpassword" className="block font-medium text-gray-900">
                                        Confirm Password
                                    </label>
                                    <div className="mt-2">
                                        <input
                                            id="textpassword"
                                            name="textpassword"
                                            type="password"
                                            required
                                            autoComplete="new-password"
                                            value={stateformdata.textpassword}
                                            onChange={handlesignupform}
                                            className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2"
                                        />
                                    </div>
                                </div>
                            </div>

                        </div>

                        <div className="hqb-sign-up-button flex justify-between items-end min-[250px]:w-[80vw] sm:w-[65vw] md:w-[42vw] 3xl:w-[41.5vw]">
                            <Button className="min-[250px]:text-xs min-[250px]:px-2 min-[250px]:py-1 sm:px-4 sm:py-2 sm:text-sm md:text-md  px-4 py-2 bg-purple-700 border-2 border-purple-700 text-white font-bold rounded-lg hover:bg-white hover:text-purple-700 hover:cursor-pointer" onClick={handlesubmitform}>{t("auth.signup")}</Button>

                            <div className="hqb-sign-in-button flex justify-center items-center gap-2">
                                <h1 className="text-blue-600 font-bold min-[250px]:text-right min-[250px]:text-xs sm:text-sm md:text-md">
                                    Already Have An Account?
                                </h1>
                                <Link to={"/auth/HR/login"}>
                                    <Button className="min-[250px]:text-xs min-[250px]:px-2 min-[250px]:py-1 sm:px-4 sm:py-2 sm:text-sm md:text-md px-4 py-2 bg-purple-700 border-2 border-purple-700 text-white font-bold rounded-lg hover:bg-white hover:text-purple-700 hover:cursor-pointer">{t("auth.signin")}</Button>
                                </Link>
                            </div>
                        </div>
                    </div> */}

                
                
                <div className="hqb-form-button-group w-full grid grid-cols-1 gap-5">

                    <div className="hqb-form-container grid min-[250px]:grid-cols-1 sm:grid-cols-2 w-full min-[250px]:gap-3 sm:gap-10 justify-center items-center">

                        <div className="hqb-form-group-1 w-full flex flex-col gap-3">
                            <div className="hqb-label-field-pair flex flex-col ">
                                <label htmlFor="firstname">
                                    {t('signup.firstName')}
                                </label>
                                <input
                                    id="firstname"
                                    name="firstname"
                                    type="text"
                                    required
                                    autoComplete="text"
                                    value={stateformdata.firstname}
                                    onChange={handlesignupform}
                                    className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2" />
                            </div>
                            <div className="hqb-label-field-pair flex flex-col">
                                <label htmlFor="lastname">
                                    {t('signup.lastName')}
                                </label>
                                <input
                                    id="lastname"
                                    name="lastname"
                                    type="text"
                                    required
                                    autoComplete="lastname"
                                    value={stateformdata.lastname}
                                    onChange={handlesignupform}
                                    className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2" />
                            </div>
                            <div className="hqb-label-field-pair flex flex-col">
                                <label htmlFor="email">
                                    {t('auth.email')}
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    value={stateformdata.email}
                                    onChange={handlesignupform}
                                    className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2" />
                            </div>
                            <div className="hqb-label-field-pair flex flex-col">
                                <label htmlFor="password">
                                    {t('auth.password')}
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    autoComplete="new-password"
                                    value={stateformdata.password}
                                    onChange={handlesignupform}
                                    className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2" />
                            </div>
                            <div className="hqb-label-field-pair flex flex-col">
                                <label htmlFor="textpassword">
                                    {t('auth.confirmPassword')}
                                </label>
                                <input
                                    id="textpassword"
                                    name="textpassword"
                                    type="password"
                                    required
                                    autoComplete="new-password"
                                    value={stateformdata.textpassword}
                                    onChange={handlesignupform}
                                    className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2" />
                            </div>
                        </div>

                        <div className="hqb-form-group-2 w-full flex flex-col gap-3">
                            <div className="hqb-label-field-pair flex flex-col">
                                <label htmlFor="contactnumber">
                                    {t('hr.contactNumber')}
                                </label>
                                <input
                                    id="contactnumber"
                                    name="contactnumber"
                                    type="number"
                                    required
                                    autoComplete="text"
                                    value={stateformdata.contactnumber}
                                    onChange={handlesignupform}
                                    className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2" />
                            </div>
                            <div className="hqb-label-field-pair flex flex-col">
                                <label htmlFor="name">
                                    {t('signup.organizationName')}
                                </label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    required
                                    autoComplete="text"
                                    value={stateformdata.name}
                                    onChange={handlesignupform}
                                    className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2" />
                            </div>
                            <div className="hqb-label-field-pair flex flex-col">
                                <label htmlFor="description">
                                    {t('signup.organizationDescription')}
                                </label>
                                <input
                                    id="description"
                                    name="description"
                                    type="text"
                                    required
                                    autoComplete="text"
                                    value={stateformdata.description}
                                    onChange={handlesignupform}
                                    className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2" />
                            </div>
                            <div className="hqb-label-field-pair flex flex-col">
                                <label htmlFor="OrganizationURL">
                                    {t('signup.organizationUrl')}
                                </label>
                                <input
                                    id="OrganizationURL"
                                    name="OrganizationURL"
                                    type="text"
                                    required
                                    autoComplete="text"
                                    value={stateformdata.OrganizationURL}
                                    onChange={handlesignupform}
                                    className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2" />
                            </div>
                            <div className="hqb-label-field-pair flex flex-col">
                                <label htmlFor="OrganizationMail">
                                    {t('signup.organizationMail')}
                                </label>
                                <input
                                    id="OrganizationMail"
                                    name="OrganizationMail"
                                    type="text"
                                    required
                                    autoComplete="text"
                                    value={stateformdata.OrganizationMail}
                                    onChange={handlesignupform}
                                    className="w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm/6 p-2" />
                            </div>

                        </div>
                    </div>

                    <div className="hqb-buttons w-full flex justify-between">
                        <Button className="min-[250px]:text-xs min-[250px]:px-2 min-[250px]:py-1 sm:px-4 sm:py-2 sm:text-sm md:text-md  px-4 py-2 bg-purple-700 border-2 border-purple-700 text-white font-bold rounded-lg hover:bg-white hover:text-purple-700 hover:cursor-pointer" onClick={handlesubmitform}>{t('auth.signup')}</Button>
                        <div className="hqb-sign-in flex justify-center items-center gap-2">
                            <p className="min-[250px]:text-xs sm:text-sm">{t('signup.alreadyAccount')}</p>
                            <Link to={"/auth/HR/login"}>
                                <Button className="min-[250px]:text-xs min-[250px]:px-2 min-[250px]:py-1 sm:px-4 sm:py-2 sm:text-sm md:text-md px-4 py-2 bg-purple-700 border-2 border-purple-700 text-white font-bold rounded-lg hover:bg-white hover:text-purple-700 hover:cursor-pointer">{t('auth.signin')}</Button>
                            </Link>
                        </div>
                    </div>

                </div>
            </div>

        </>
    )
}