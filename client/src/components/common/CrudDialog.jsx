// 通用 CRUD 弹窗：传入字段定义即可生成表单，提交走 apiService。
// 用于公告/招聘/申请人/面试/HR档案等管理页，保持一致的交互与样式。
import { useEffect, useState } from "react"
import { Pencil, Plus } from "lucide-react"
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { useI18n } from "../../i18n/index.jsx"

/**
 * fields: [{ name, label, type?: text|email|textarea|date|select|number, options?: [{value,label}], required?, placeholder? }]
 * initial: 编辑时的初始值对象
 * onSubmit: async (values) => void，由调用方组装请求体并调用接口
 */
export const CrudDialog = ({ mode = "create", title, description, triggerLabel, fields = [], initial = {}, onSubmit, triggerIcon }) => {
    const { t } = useI18n()
    const [open, setOpen] = useState(false)
    const [values, setValues] = useState(initial)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState("")

    useEffect(() => {
        if (open) {
            setValues(initial)
            setError("")
        }
    }, [open, initial])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setBusy(true)
        setError("")
        try {
            await onSubmit(values)
            setOpen(false)
        } catch (err) {
            setError(err?.response?.data?.message || err?.message || t('common.error'))
        } finally {
            setBusy(false)
        }
    }

    const icon = triggerIcon ?? (mode === "edit" ? <Pencil size={14} /> : <Plus size={14} />)

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button className={mode === "edit" ? "hqb-btn-secondary text-xs" : "hqb-btn-primary"}>
                    {icon} {triggerLabel}
                </button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    {description && <DialogDescription>{description}</DialogDescription>}
                </DialogHeader>
                <form onSubmit={handleSubmit} className="grid gap-4 py-1">
                    {fields.map((field) => (
                        <div key={field.name}>
                            <label className="hqb-label" htmlFor={`crud-${field.name}`}>{field.label}</label>
                            {field.type === "textarea" ? (
                                <textarea
                                    id={`crud-${field.name}`}
                                    className="hqb-input min-h-[90px] resize-y"
                                    value={values[field.name] ?? ""}
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                                />
                            ) : field.type === "select" ? (
                                <select
                                    id={`crud-${field.name}`}
                                    className="hqb-input"
                                    value={values[field.name] ?? ""}
                                    required={field.required}
                                    onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                                >
                                    <option value="">-</option>
                                    {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                </select>
                            ) : (
                                <input
                                    id={`crud-${field.name}`}
                                    className="hqb-input"
                                    type={field.type ?? "text"}
                                    value={values[field.name] ?? ""}
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                                />
                            )}
                        </div>
                    ))}
                    {error && <p className="hqb-form-error">{error}</p>}
                    <DialogFooter>
                        <button type="button" className="hqb-btn-secondary" onClick={() => setOpen(false)}>{t('common.cancel')}</button>
                        <button type="submit" className="hqb-btn-primary" disabled={busy}>{busy ? t('common.loading') : t('common.confirm')}</button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
