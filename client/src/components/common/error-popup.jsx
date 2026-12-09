import { useI18n } from "../../i18n/index.jsx"
export const ErrorPopup = ({ error }) => {
    const { t } = useI18n()
    return (
        <>
            <div className="hqb-error-popup-container fixed top-5 items-center border-2 border-gray-600 p-2 rounded-lg animate-jump-in animate-once animate-ease-linear min-[200px]:text-[12px] sm:text-[15px] bg-white">
                <div className="hqb-error-popup-content flex justify-center items-center gap-2">
                    <div className="hqb-error-img">
                        <img src="/assets/error.png" alt={t('common.error')} className="md:w-8 min-[200px]:w-5" />
                    </div>
                    <div className="hqb-error-content">
                        <p className="">{error}</p>
                    </div> 
                </div>
            </div>
        </>
    )
}
