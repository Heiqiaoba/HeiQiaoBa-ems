import { EmployeeDetailsDialogBox } from "./dialogboxes.jsx"
import { DeleteEmployeeDialogBox } from "./dialogboxes.jsx"
import { RemoveEmployeeFromDepartmentDialogBox } from "./dialogboxes.jsx"
import { useI18n } from "../../../i18n/index.jsx"
import { CanWrite } from "../CanWrite.jsx"

export const ListWrapper = ({ children }) => {
    return (
        <div className={`hqb-wrapper-container p-3 rounded-xl border border-slate-200 bg-white shadow-sm w-auto`}>
            {children}
        </div>
    )
}

export const HeadingBar = ({ table_layout, table_headings, i18nKeys }) => {
    const hiddenOnMobileKeys = ['auth.email', 'common.department', 'hr.contactNumber']
    return (
        <div className={`hqb-heading-container grid min-[250px]:grid-cols-2 sm:${table_layout ? table_layout : `grid-cols-5`} rounded-lg gap-4 overflow-auto`}>
            {
                table_headings.map((item, index) => <div key={item} className={`heading-content text-white bg-slate-800 font-semibold min-[250px]:text-xs xl:text-xl min-[250px]:p-1 sm:p-2 rounded-lg text-center flex justify-center items-center 
                ${(i18nKeys ? hiddenOnMobileKeys.includes(i18nKeys[index]) : (["Email", "Department", "Contact Number"].includes(item))) ? `min-[250px]:hidden sm:flex` : ""}`}>
                    {item}
                </div>)
            }
        </div>
    )
}

export const ListContainer = ({ children }) => {
    return (
        <div className={`hqb-list-item-container px-2 py-2 border-2 border-blue-700 rounded-lg w-auto`}>
            {children}
        </div>
    )
}

export const ListItems = ({ TargetedState }) => {
    const { t } = useI18n()
    return (
        <>
            {TargetedState.data ? TargetedState.data.map((item) => <div key={item._id} className={`hqb-list-item-container grid min-[250px]:grid-cols-2 sm:grid-cols-5 py-1 gap-2 justify-center items-center border-b border-slate-100`}>
                <div className="hqb-heading-content font-bold min-[250px]:text-sm sm:text-xs lg:text-sm xl:text-lg p-2 rounded-lg text-start overflow-hidden text-ellipsis">
                    {`${item.firstname} ${item.lastname}`}
                </div>
                <div className="hqb-heading-content font-bold min-[250px]:text-sm sm:text-xs xl:text-lg p-2 rounded-lg text-start overflow-hidden text-ellipsis min-[250px]:hidden sm:block">
                    {item.email}
                </div>
                <div className="hqb-heading-content font-bold min-[250px]:text-sm sm:text-xs lg:text-sm xl:text-lg p-2 rounded-lg text-center overflow-hidden text-ellipsis min-[250px]:hidden sm:block">
                    {item.department ? item.department.name : t('hr.notSpecified')}
                </div>
                <div className="hqb-heading-content font-bold min-[250px]:text-sm sm:text-xs lg:text-sm  xl:text-lg p-2 rounded-lg text-center overflow-hidden text-ellipsis min-[250px]:hidden sm:block">
                    {item.contactnumber}
                </div>
                <div className="hqb-heading-content text-slate-800 font-medium min-[250px]:text-xs xl:text-lg p-2 rounded-lg text-center flex justify-center items-center min-[250px]:gap-1 xl:gap-2">
                    {/* <button className="hqb-btn-sm hqb-btn-blue-700 text-md border-2 border-blue-800 px-2 py-1 rounded-md hover:bg-blue-800 hover:text-white">View</button> */}
                    <EmployeeDetailsDialogBox EmployeeID={item._id} />
                    <CanWrite><DeleteEmployeeDialogBox EmployeeID={item._id} /></CanWrite>
                </div>
            </div>) : null}
        </>
    )
}


export const DepartmentListItems = ({ TargetedState }) => {
    return (
        <>
            {TargetedState ? TargetedState.employees.map((item) => <div key={item._id} className={`hqb-list-item-container grid min-[250px]:grid-cols-2 sm:grid-cols-4 py-1 gap-2 justify-center items-center border-b border-slate-100`}>
                <div className="hqb-heading-content font-bold min-[250px]:text-sm sm:text-xs lg:text-sm xl:text-lg p-2 rounded-lg text-center overflow-hidden text-ellipsis">
                    {`${item.firstname} ${item.lastname}`}
                </div>
                <div className="hqb-heading-content font-bold min-[250px]:text-sm sm:text-xs xl:text-lg p-2 rounded-lg text-center overflow-hidden text-ellipsis min-[250px]:hidden sm:block">
                    {item.email}
                </div>
                <div className="hqb-heading-content font-bold min-[250px]:text-sm sm:text-xs lg:text-sm  xl:text-lg p-2 rounded-lg text-center overflow-hidden text-ellipsis min-[250px]:hidden sm:block">
                    {item.contactnumber}
                </div>
                <div className="hqb-heading-content text-slate-800 font-medium min-[250px]:text-xs xl:text-lg p-2 rounded-lg text-center flex justify-center items-center min-[250px]:gap-1 xl:gap-2">
                    <CanWrite><RemoveEmployeeFromDepartmentDialogBox DepartmentName={TargetedState.name} DepartmentID={TargetedState._id} EmployeeID={item._id}/></CanWrite>
                </div>
            </div>) : null}
        </>
    )
}