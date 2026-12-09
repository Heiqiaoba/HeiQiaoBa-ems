import { HRDepartmentTabs } from "../../../components/common/Dashboard/departmentTabs"
import { CreateDepartmentDialogBox } from "../../../components/common/Dashboard/dialogboxes"
import { useI18n } from "../../../i18n/index.jsx"
import { CanWrite } from "../../../components/common/CanWrite.jsx"
export const HRDepartmentPage = () => {
    const { t } = useI18n()
    return (
        <div className="hqb-department-container mt-5 min-[250px]:mx-1 sm:mx-2 w-auto flex flex-col gap-3 h-[97%]">
            <div className="hqb-department-heading flex justify-between items-center min-[250px]:flex-col min-[250px]:gap-2 min-[400px]:flex-row">
                <h1 className="min-[250px]:text-2xl md:text-4xl font-bold">
                    {t('nav.departments')}
                </h1>
                <CanWrite><CreateDepartmentDialogBox /></CanWrite>
            </div>
            <HRDepartmentTabs />
        </div>
    )
}