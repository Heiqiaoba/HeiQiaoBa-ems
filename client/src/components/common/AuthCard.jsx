// 认证页统一外壳：居中卡片 + 图标 + 标题 + 副标题。
import { Link } from "react-router-dom"
import { ShieldCheck } from "lucide-react"

export const AuthCard = ({ icon: Icon = ShieldCheck, title, subtitle, backTo, children }) => (
    <div className="hqb-app-canvas flex min-h-screen items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
            {backTo && (
                <Link to={backTo} className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-indigo-600">
                    ← 返回
                </Link>
            )}
            <div className="hqb-auth-card">
                <div className="mb-6 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <Icon size={22} strokeWidth={2} />
                    </span>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900">{title}</h1>
                        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
                    </div>
                </div>
                {children}
            </div>
            <p className="mt-6 text-center text-xs text-slate-400">© {new Date().getFullYear()} HeiQiaoBa EMS</p>
        </div>
    </div>
)
