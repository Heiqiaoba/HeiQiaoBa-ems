// 通用导出按钮：接收当前页的 columns/rows，一键导出 Excel。
import { Download } from "lucide-react"
import { exportToExcel } from "../../utils/exportExcel.js"
import { useI18n } from "../../i18n/index.jsx"

export const ExportButton = ({ columns, rows, fileName, disabled }) => {
    const { t } = useI18n()
    return (
        <button
            type="button"
            className="hqb-btn-secondary"
            disabled={disabled}
            onClick={() => exportToExcel(rows, columns, fileName, fileName)}
            title={t('common.export') ?? "Export"}
        >
            <Download size={15} /> {t('common.export') ?? "Export"}
        </button>
    )
}
