import { createSlice } from "@reduxjs/toolkit";
import { HRAsyncReducer } from "../AsyncReducers/asyncreducer.js";
import { HandlePostHumanResources, HandleGetHumanResources } from "../Thunks/HRThunk.js";

const HRSlice = createSlice({
    name: "HumanResources",
    initialState: {
        data: null,
        isLoading: false,
        isAuthenticated: false,
        isSignUp: false,
        isAuthourized: false,
        isVerified: false,
        role: null,
        isVerifiedEmailAvailable : false,
        isResetPassword: false,
        error: {
            status: false,  
            message: null,
            content: null
        }
    },
    reducers: {
        // 会话失效时由 ApiAuthSync 直接派发，清除登录态
        resetAuth: (state) => { state.isAuthenticated = false; },
    },
    extraReducers: (builder) => {
        HRAsyncReducer(builder, HandlePostHumanResources)
        HRAsyncReducer(builder, HandleGetHumanResources)
    }
})

export default HRSlice.reducer