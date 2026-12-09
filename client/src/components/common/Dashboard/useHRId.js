import { useEffect, useState } from "react"
import { apiService } from "../../../redux/apis/APIService.js"
import { HRHRProfilesEndPoints } from "../../../redux/apis/APIsEndpoints.js"

/**
 * 从 HR 档案列表获取一个本组织内的 HR ID。
 * HR 登录态保存在 httpOnly Cookie（前端无法直接读取 HRid），
 * 而 Leave/Request 的 HR 更新接口需要一个属于本组织的 HRID，
 * 因此这里取 HR 列表中的第一条作为审批人 ID（同组织内均通过服务端组织隔离校验）。
 */
export const useHRId = () => {
    const [hrId, setHrId] = useState("")

    useEffect(() => {
        let active = true
        apiService.get(HRHRProfilesEndPoints.GETALL, { withCredentials: true })
            .then((response) => {
                if (!active) return
                const list = response?.data?.data
                const first = Array.isArray(list) ? list[0] : null
                if (first?._id) setHrId(first._id)
            })
            .catch((err) => {
                if (err?.response?.status === 401) {
                    window.location.href = "/auth/HR/login"
                }
            })
        return () => { active = false }
    }, [])

    return hrId
}
