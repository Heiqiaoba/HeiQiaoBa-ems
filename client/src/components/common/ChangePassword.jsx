import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiService } from "../../redux/apis/APIService"
import { APIsEndPoints, HREndPoints } from "../../redux/apis/APIsEndpoints"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { useI18n } from "../../i18n/index.jsx"

// 修改密码：校验当前密码，成功后后端递增 tokenVersion 并清除 Cookie，
// 前端跳回登录页用新密码重新登录。role 决定调用 HR / 员工接口。
export const ChangePassword = ({ role = "HR" }) => {
    const { t } = useI18n()
    const navigate = useNavigate()
    const [open, setOpen] = useState(false)
    const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" })
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSuccess("")
        if (form.newPassword.length < 8) {
            setError(t('auth.passwordMin'))
            return
        }
        if (form.newPassword !== form.confirmPassword) {
            setError(t('auth.passwordMismatch'))
            return
        }
        setLoading(true)
        try {
            const endpoint = role === "HR" ? HREndPoints.CHANGE_PASSWORD : APIsEndPoints.CHANGE_PASSWORD
            const { data } = await apiService.post(endpoint, {
                currentPassword: form.currentPassword,
                newPassword: form.newPassword,
            }, { withCredentials: true })
            if (data?.success) {
                setSuccess(t('auth.passwordChanged'))
                setTimeout(() => navigate(role === "HR" ? "/auth/HR/login" : "/auth/employee/login"), 1200)
            } else {
                setError(data?.message || t('auth.failed'))
            }
        } catch (err) {
            setError(err.response?.data?.message || t('auth.failedRetry'))
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900">
                    {t('auth.changePassword')}
                </button>
            </DialogTrigger>
            <DialogContent className="max-w-[340px] sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('auth.changePassword')}</DialogTitle>
                    <DialogDescription>{t('auth.changePasswordDesc')}</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="hqb-change-password-form flex flex-col gap-3">
                    <input
                        type="password"
                        name="currentPassword"
                        placeholder={t('auth.currentPassword')}
                        value={form.currentPassword}
                        onChange={handleChange}
                        required
                        className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />
                    <input
                        type="password"
                        name="newPassword"
                        placeholder={t('auth.newPasswordPlaceholder')}
                        value={form.newPassword}
                        onChange={handleChange}
                        required
                        className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />
                    <input
                        type="password"
                        name="confirmPassword"
                        placeholder={t('auth.confirmNewPasswordPlaceholder')}
                        value={form.confirmPassword}
                        onChange={handleChange}
                        required
                        className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />
                    {error && <p className="text-red-600 text-sm">{error}</p>}
                    {success && <p className="text-green-600 text-sm">{success}</p>}
                    <Button type="submit" disabled={loading} className="bg-blue-700 text-white font-bold">
                        {loading ? t('auth.submitting') : t('auth.confirmChange')}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
