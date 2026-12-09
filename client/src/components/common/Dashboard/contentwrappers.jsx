import { KeyDetailsBox } from "./keydetailboxes"
import { Link } from "react-router-dom"

export const ContentWraperMain = ({ children }) => {
    return (
        <div className="hqb-container h-full w-auto flex flex-col">
            {children ? children : null}
        </div>
    )
}

// 统计卡片统一作为跳转入口（对应子路由均已实现）。
export const KeyDetailBoxContentWrapper = ({ imagedataarray, data }) => {
    return (
        <div className="hqb-key-details-box-content grid min-[250px]:grid-cols-1 sm:grid-cols-2 min-[1000px]:grid-cols-4 my-2">
            {imagedataarray.map((item) => {
                const card = <KeyDetailsBox image={item.image} dataname={item.dataname} data={data ? data[item.dataKey ?? item.dataname] : ""} />
                return <Link key={item.path} to={item.path}>{card}</Link>
            })}
        </div>
    )
}
