import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { useI18n } from "../../i18n/index.jsx"

export const EntryPage = () => {
    const { t } = useI18n()
    return (
        <div className="hqb-entry-page-container h-[100vh] flex justify-center items-center">
            <div className="hqb-entry-page-content">
                <div className="hqb-entry-image flex flex-col justify-center items-center mb-10 w-auto">
                    <img src="/assets/welcome.png" alt="" className="sm:max-w-sm md:max-w-md lg:max-w-md xl:max-w-lg" />
                    <h1 className="text-xl text-blue-600 font-bold min-[300px]:text-lg min-[300px]:text-center">{t('entry.welcome')}</h1>
                </div>
                <div className="hqb-buttons flex justify-center placeholder:items-center gap-5">
                    <Link to={"/auth/employee/login"}><Button className="bg-purple-600 text-white font-bold text-lg">{t('auth.entry.employee')}</Button></Link>
                    <Link to={"/auth/HR/login"}><Button className="bg-purple-600 text-white font-bold text-lg">{t('auth.entry.hrAdmin')}</Button> </Link>
                </div>
            </div>
        </div >
    )
}
