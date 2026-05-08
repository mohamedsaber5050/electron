import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";
import { logout } from "./authSlice";



export const addPhoneNumberAsync = createAsyncThunk('phone/add', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/phoneNumbers/AddPhoneNumber`, body, {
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

export const updatePhoneNumberAsync = createAsyncThunk('phone/update', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.put(`${apiUrl}/phoneNumbers/UpdatePhoneNumber`, body, {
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

export const deletePhoneNumberAsync = createAsyncThunk('phone/delete', async ({ id, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/phoneNumbers/deletePhoneNumber/${id}`, {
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

export const getOnePhoneNumberAsync = createAsyncThunk('phone/get-one', async ({ id, token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/phoneNumbers/GetPhoneNumberByid/${id}`, {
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

export const getCurrentUserPhoneNumberAsync = createAsyncThunk('phone/get-all', async ({ token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/phoneNumbers/UserPhoneNumbers`, {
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


const phoneSlice = createSlice({
    name: "phone",
    initialState: {
        userPhoneNumbers: [],
        selectedPhoneNumber: null,
        loading: false,
        error: null,
        message: null
    },
    extraReducers: (builder) => {
        builder
            // Add Phone
            .addCase(addPhoneNumberAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(addPhoneNumberAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.message = action.payload.message;
            })
            .addCase(addPhoneNumberAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            })

            // Update Phone
            .addCase(updatePhoneNumberAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(updatePhoneNumberAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.message = action.payload.message;
            })
            .addCase(updatePhoneNumberAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            })

            // Delete Phone
            .addCase(deletePhoneNumberAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(deletePhoneNumberAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.userPhoneNumbers = state.userPhoneNumbers.filter(phone => phone.id !== action.payload.data);
                state.message = action.payload.message;
            })
            .addCase(deletePhoneNumberAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            })

            // Get One Address
            .addCase(getOnePhoneNumberAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(getOnePhoneNumberAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedPhoneNumber = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(getOnePhoneNumberAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            })

            // Get Current User Addresses
            .addCase(getCurrentUserPhoneNumberAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(getCurrentUserPhoneNumberAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.userPhoneNumbers = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(getCurrentUserPhoneNumberAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload.message;
            });
    }
})


export default phoneSlice.reducer;
