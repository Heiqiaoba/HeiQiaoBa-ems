import { createSlice } from "@reduxjs/toolkit"
import { AsyncReducer } from "../AsyncReducers/asyncreducer"
import { HandlePostEmployees, HandleGetEmployees } from "../Thunks/EmployeeThunk"

const EmployeeSlice = createSlice({
    name: 'employees',
    initialState: {
        data: null, 
        isLoading: false,
        isAuthenticated: false,
        isAuthourized: false,
        isVerified: false,
        role: null,
        isResetPasswords: false,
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
        AsyncReducer(builder, HandlePostEmployees); 
        AsyncReducer(builder, HandleGetEmployees)
    }
})

export default EmployeeSlice.reducer