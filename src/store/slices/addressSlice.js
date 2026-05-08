import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";
import { logout } from "./authSlice";



export const addAddressAsync = createAsyncThunk('address/add', async ({ body, token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/address`, body, {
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

export const updateAddressAsync = createAsyncThunk('address/update', async ({ body, token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.put(`${apiUrl}/address`, body, {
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

export const deleteAddressAsync = createAsyncThunk('address/delete', async ({ token, id }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/address/${id}`, {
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

export const getOneAddressAsync = createAsyncThunk('address/get-one', async ({ token, id }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/address/${id}`, {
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

export const getCurrentUserAddressesAsync = createAsyncThunk('address/get-current-user', async ({ token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/address/my-addresses`, {
            headers: {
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

const addressSlice = createSlice({
    name: "address",
    initialState: {
        userAddresses: [],
        selectedAddress: null,
        loading: false,
        error: null,
        message: null
    },
    extraReducers: (builder) => {
        builder
            // Add Address
            .addCase(addAddressAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(addAddressAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.userAddresses = [...state.userAddresses, action.payload.data];
                state.message = action.payload.message;
            })
            .addCase(addAddressAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            })

            // Update Address
            .addCase(updateAddressAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(updateAddressAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.userAddresses = state.userAddresses.map(address =>
                    address.id === action.payload.data ? { ...address, ...action.payload.data } : address
                );
                state.message = action.payload.message;
            })
            .addCase(updateAddressAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            })

            // Delete Address
            .addCase(deleteAddressAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(deleteAddressAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.userAddresses = state.userAddresses.filter(address => address.id !== action.payload.data);
                state.message = action.payload.message;
            })
            .addCase(deleteAddressAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            })

            // Get One Address
            .addCase(getOneAddressAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(getOneAddressAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedAddress = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(getOneAddressAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            })

            // Get Current User Addresses
            .addCase(getCurrentUserAddressesAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(getCurrentUserAddressesAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.userAddresses = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(getCurrentUserAddressesAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            });
    }
})

export default addressSlice.reducer;

