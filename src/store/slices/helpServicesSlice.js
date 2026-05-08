import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";

export const getHelpServicesDataAsync = createAsyncThunk('helpServices/get-data', async (_, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/helpService/getAll`)
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const addHelpServicesDataAsync = createAsyncThunk('helpServices/add-data', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/helpService/create`, body, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "multipart/form-data"
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const updateHelpServicesDataAsync = createAsyncThunk('helpServices/update-data', async ({ id, body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.put(`${apiUrl}/helpService/update/${id}`, body, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "multipart/form-data"
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const deleteHelpServicesDataAsync = createAsyncThunk('helpServices/delete-data', async ({ id, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/helpService/delete/${id}`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

const helpServicesSlice = createSlice({
    name: "helpService",
    initialState: {
        loading: false,
        error: null,
        message: null,
        helpServices: [], // Array to store all help services
        currentHelpService: null, // For single help service operations
    },
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        clearMessage: (state) => {
            state.message = null;
        },
        setCurrentHelpService: (state, action) => {
            state.currentHelpService = action.payload;
        },
        clearCurrentHelpService: (state) => {
            state.currentHelpService = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Get Help Services
            .addCase(getHelpServicesDataAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getHelpServicesDataAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.helpServices = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(getHelpServicesDataAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || "Failed to get help services";
            })

            // Add Help Service
            .addCase(addHelpServicesDataAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addHelpServicesDataAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.helpServices.push(action.payload.data);
                state.message = action.payload.message;
            })
            .addCase(addHelpServicesDataAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || "Failed to add help service";
            })

            // Update Help Service
            .addCase(updateHelpServicesDataAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateHelpServicesDataAsync.fulfilled, (state, action) => {
                state.loading = false;
                const updatedIndex = state.helpServices.findIndex(
                    service => service.id === action.payload.data.id
                );
                if (updatedIndex !== -1) {
                    state.helpServices[updatedIndex] = action.payload.data;
                }
                state.message = action.payload.message;
                state.currentHelpService = null;
            })
            .addCase(updateHelpServicesDataAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || "Failed to update help service";
            })

            // Delete Help Service
            .addCase(deleteHelpServicesDataAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteHelpServicesDataAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.helpServices = state.helpServices.filter(
                    service => service.id !== action.payload.data.id
                );
                state.message = action.payload.message;
            })
            .addCase(deleteHelpServicesDataAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || "Failed to delete help service";
            });
    }
})

export const {
    clearError,
    clearMessage,
    setCurrentHelpService,
    clearCurrentHelpService
} = helpServicesSlice.actions;

export default helpServicesSlice.reducer;