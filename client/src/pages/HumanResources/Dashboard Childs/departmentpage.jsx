import { HRDepartmentTabs } from "../../../components/common/Dashboard/departmentTabs"
import { CreateDepartmentDialogBox } from "../../../components/common/Dashboard/dialogboxes"
import { useI18n } from "../../../i18n/index.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
import { PageHeader } from "../../../components/common/ui-kit.jsx"

export const HRDepartmentPage = () => {
    const { t } = useI18n()
    return (
        <div className="hqb-page">
            <PageHeader
                title={t('nav.departments')}
                subtitle={t('hr.availableDepartments') ?? undefined}
                actions={<CanWrite><CreateDepartmentDialogBox /></CanWrite>}
            />
            <div className="hqb-card p-5">
                <HRDepartmentTabs />
            </div>
        </div>
    )
}
