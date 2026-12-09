import { useToast } from "../../../hooks/use-toast.js"
import { useI18n } from "../../../i18n/index.jsx"
import { Button } from "@/components/ui/button"
import { useDispatch } from "react-redux"
import { useState } from "react"
import { HandlePostHREmployees } from "../../../redux/Thunks/HREmployeesThunk.js"
export const FormSubmitToast = ({ formdata }) => {
    const { toast } = useToast()
    const { t } = useI18n()
    const dispatch = useDispatch()
    const [passwordError, setPasswordError] = useState("")


    const SubmitFormData = async () => {
        // 两次密码必须一致且非空
        if (!formdata.password || formdata.password !== formdata.textpassword) {
            setPasswordError(t('auth.passwordMismatch'))
            toast({ variant: "destructive", title: t('ui.passwordMismatchTitle'), description: t('ui.passwordMismatchDesc') })
            return
        }
        setPasswordError("")
        dispatch(HandlePostHREmployees({ apiroute: "ADDEMPLOYEE", data: formdata }))
    }

    // const DisplayToast = () => {
    //     if (HREmployeesState.error.status) {
    //         return toast({
    //             variant: "destructive",
    //             title: "Uh oh! Something went wrong.",
    //             description: `${HREmployeesState.error.message}`,
    //             // action: <ToastAction altText="Try again">Try again</ToastAction>,
    //         })
    //     } else if (HREmployeesState.fetchData) {
    //         return toast({
    //             title: <p className="text-xl m-1">Success!</p>,
    //             description: <div className="flex justify-center items-center gap-2">
    //                 <img src="/assets/HR-Dashboard/correct.png" alt="" className="w-8" />
    //                 <p className="font-bold">Employee added successfully.</p>
    //             </div>,
    //         })
    //     }
    // }

    return (
        <>
            {passwordError && <p className="text-red-600 text-sm font-bold">{passwordError}</p>}
            <Button
                variant="outline"
                onClick={SubmitFormData}
                className="bg-blue-800 border-2 border-blue-800 px-4 py-2 text-white font-bold rounded-lg hover:bg-white hover:text-blue-800"
            >
                {t('hr.addEmployee')}
            </Button>
        </>
    )
}