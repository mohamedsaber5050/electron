import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";
import { logout } from "./authSlice";



export const addDeliveryMethodAsync = createAsyncThunk('deliveryMethod/add', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/adminDeliveryMethod/createDeliveryMethod`, body, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const updateDeliveryMethodAsync = createAsyncThunk('DeliveryMethod/update', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.put(`${apiUrl}/adminDeliveryMethod/UpdateDeliveryMethod`, body, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const deleteDeliveryMethodAsync = createAsyncThunk('DeliveryMethod/delete', async ({ id, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/adminDeliveryMethod/deleteDeliveryMethod/${id}`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const getOneDeliveryMethodAsync = createAsyncThunk('DeliveryMethod/get-one', async ({ id, token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/DeliveryMethod/GetDeliveryMethodById/${id}`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        if (error.response?.status === 401) {
            dispatch(logout());
        }
        return rejectWithValue(error.response.data);
    }
})

export const getAllDeliveryMethodsAsync = createAsyncThunk('DeliveryMethod/get-all', async ({ token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/DeliveryMethod/GetAllDeliveryMethods`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        if (error.response?.status === 401) {
            dispatch(logout());
        }
        return rejectWithValue(error.response.data);
    }
})


const deliverySlice = createSlice({
    name: "delivery",
    initialState: {
        deliveryMethods: [],
        deliveryMethod: null,
        loading: false,
        error: null,
        message: null,
        statusCode: null
    },
    extraReducers: (builder) => {
        builder
            .addCase(getAllDeliveryMethodsAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getAllDeliveryMethodsAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.deliveryMethods = action.payload.data;
                state.error = null;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(getAllDeliveryMethodsAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.error;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })

            // Add Delivery Method
            .addCase(addDeliveryMethodAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(addDeliveryMethodAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(addDeliveryMethodAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            })

            // Update Delivery Method
            .addCase(updateDeliveryMethodAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(updateDeliveryMethodAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(updateDeliveryMethodAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            })

            // Delete Delivery Method
            .addCase(deleteDeliveryMethodAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(deleteDeliveryMethodAsync.fulfilled, (state, action) => {
                state.loading = false;
                const { id } = action.meta.arg;
                state.deliveryMethods = state.deliveryMethods.filter(method => method.id !== id);
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(deleteDeliveryMethodAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            })

            // Get One Delivery Method
            .addCase(getOneDeliveryMethodAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(getOneDeliveryMethodAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.deliveryMethod = action.payload.data;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(getOneDeliveryMethodAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            })
    }
})


export default deliverySlice.reducer;
