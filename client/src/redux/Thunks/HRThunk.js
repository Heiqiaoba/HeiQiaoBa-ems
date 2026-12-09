import { createAsyncThunk } from "@reduxjs/toolkit";
import { apiService } from "../apis/APIService";
import { HREndPoints } from "../apis/APIsEndpoints";

export const HandleGetHumanResources = createAsyncThunk("HandleGetHumanResources", async (HRData, { rejectWithValue }) => {
    try {
        const { apiroute } = HRData;
        const response = await apiService.get(`${HREndPoints[apiroute]}`, {
            withCredentials: true
        });
        return response.data;
    }
    catch (error) {
        return rejectWithValue(error.response?.data || error.message || "请求失败");
    }
})


// 路由标识用 action.meta.arg.apiroute 读取，不再污染响应体
export const HandlePostHumanResources = createAsyncThunk("HandlePostHumanResources", async (HRData, { rejectWithValue }) => {
    const { apiroute, data, type } = HRData
    try {
        if (type == "resetpassword") {
            const response = await apiService.post(`${HREndPoints.RESET_PASSWORD(apiroute)}`, data, {
                withCredentials: true
            })
            return response.data
        }
        else {
            const response = await apiService.post(`${HREndPoints[apiroute]}`, data, {
                withCredentials: true
            })
            return response.data
        }
    } catch (error) {
        return rejectWithValue(error.response?.data || error.message || "请求失败");
    }
})

// 以下 thunk 暂未接入业务，保留命名导出；三个类型字符串必须互不相同
export const HandlePutHumanResources = createAsyncThunk("HandlePutHumanResources", async () => { })

export const HandlePatchHumanResources = createAsyncThunk("HandlePatchHumanResources", async () => { })

export const HandleDeleteHumanResources = createAsyncThunk("HandleDeleteHumanResources", async () => { })