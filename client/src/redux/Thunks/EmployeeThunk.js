import { createAsyncThunk } from '@reduxjs/toolkit'
import { apiService } from '../apis/APIService'
import { APIsEndPoints } from '../apis/APIsEndpoints.js'


// 路由标识不再污染响应体：reducer 直接读 action.meta.arg.apiroute（createAsyncThunk 自动透传入参）
export const HandleGetEmployees = createAsyncThunk("handleGetEmployees", async (EmployeeData, { rejectWithValue }) => {
    try {
        const { apiroute } = EmployeeData
        const response = await apiService.get(`${APIsEndPoints[apiroute]}`, {
            withCredentials: true
        })
        return response.data
    } catch (error) {
        return rejectWithValue(error.response?.data || error.message || "请求失败");
    }
})

export const HandlePostEmployees = createAsyncThunk("HandlePostEmployees", async (EmployeeData, { rejectWithValue }) => {
    const { apiroute, data, type } = EmployeeData
    try {
        if (type == "resetpassword") {
            const response = await apiService.post(`${APIsEndPoints.RESET_PASSWORD(apiroute)}`, data, {
                withCredentials: true
            })
            return response.data
        }
        else {
            const response = await apiService.post(`${APIsEndPoints[apiroute]}`, data, {
                withCredentials: true
            })
            return response.data
        }
    } catch (error) {
        return rejectWithValue(error.response?.data || error.message || "请求失败");
    }
})

// 以下 thunk 暂未接入业务，保留命名导出以便现有 import 不受影响
export const HandlePutEmployees = createAsyncThunk("HandlePutEmployees", async () => { })

export const HandlePatchEmployees = createAsyncThunk("HandlePatchEmployees", async () => { })

export const HandleDeleteEmployees = createAsyncThunk("HandleDeleteEmployees", async () => { })
