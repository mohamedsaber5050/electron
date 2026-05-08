import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";
import { logout } from "./authSlice";



export const addFixedPageAsync = createAsyncThunk('fixedPage/add', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/AdminFixedPage/CreateFixedPage`, body, {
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

export const updateFixedPageAsync = createAsyncThunk('fixedPage/update', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.put(`${apiUrl}/AdminFixedPage/UpdateFixedPage`, body, {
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

export const deleteFixedPageAsync = createAsyncThunk('fixedPage/delete', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/AdminFixedPage/DeleteFixedPage/${id}`, {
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

export const getOneFixedPageAsync = createAsyncThunk('fixedPage/get-one', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/FixedPage/GetById/${id}`, {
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

export const getAllFixedPagesAsync = createAsyncThunk('fixedPage/get-all', async ({ token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/FixedPage/GetAll`, {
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

const fixedPageSlice = createSlice({
    name: "fixedPage",
    initialState: {
        fixedPages: [],
        fixedPage: null,
        loading: false,
        error: null,
        message: null
    },
    extraReducers: (builder) => {
        builder
            // Add Fixed Page
            .addCase(addFixedPageAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(addFixedPageAsync.fulfilled, (state, { payload }) => {
                state.loading = false;
                // state.fixedPages.push(payload.data);
                state.message = payload.message;
            })
            .addCase(addFixedPageAsync.rejected, (state, { payload }) => {
                state.loading = false;
                state.error = payload?.message || "Failed to add fixed page";
            })

            // Update Fixed Page
            .addCase(updateFixedPageAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(updateFixedPageAsync.fulfilled, (state, { payload }) => {
                state.loading = false;
                // const updatedPage = payload.data;
                // state.fixedPages = state.fixedPages.map(page =>
                //     page.id === updatedPage.id ? updatedPage : page
                // );
                // if (state.fixedPage?.id === updatedPage.id) {
                //     state.fixedPage = updatedPage;
                // }
                state.message = payload.message;
            })
            .addCase(updateFixedPageAsync.rejected, (state, { payload }) => {
                state.loading = false;
                state.error = payload?.message || "Failed to update fixed page";
            })

            // Delete Fixed Page
            .addCase(deleteFixedPageAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(deleteFixedPageAsync.fulfilled, (state, { payload, meta }) => {
                state.loading = false;
                const { id } = meta.arg;
                state.fixedPages = state.fixedPages.filter(page => page.id !== id);
                if (state.fixedPage?.id === id) {
                    state.fixedPage = null;
                }
                state.message = payload.message;
            })
            .addCase(deleteFixedPageAsync.rejected, (state, { payload }) => {
                state.loading = false;
                state.error = payload?.message || "Failed to delete fixed page";
            })

            // Get One Fixed Page
            .addCase(getOneFixedPageAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(getOneFixedPageAsync.fulfilled, (state, { payload }) => {
                state.loading = false;
                state.fixedPage = payload.data;
                state.message = payload.message;
            })
            .addCase(getOneFixedPageAsync.rejected, (state, { payload }) => {
                state.loading = false;
                state.fixedPage = null;
                state.error = payload?.message || "Failed to fetch fixed page";
            })

            // Get All Fixed Pages
            .addCase(getAllFixedPagesAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(getAllFixedPagesAsync.fulfilled, (state, { payload }) => {
                state.loading = false;
                state.fixedPages = payload.data;
                state.message = payload.message;
            })
            .addCase(getAllFixedPagesAsync.rejected, (state, { payload }) => {
                state.loading = false;
                state.fixedPages = [];
                state.error = payload?.message || "Failed to fetch fixed pages";
            });
    }
})

export default fixedPageSlice.reducer;