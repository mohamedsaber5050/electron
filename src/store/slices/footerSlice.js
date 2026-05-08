import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";

export const getFooterDataAsync = createAsyncThunk('footer/get-footer-data', async (_, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/footer/getFooter`)
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const addFooterDataAsync = createAsyncThunk('footer/add-footer-data', async ({ token, body }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/footer/createFooter`, body, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const updateFooterDataAsync = createAsyncThunk('footer/update-footer-data', async ({ token, body, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.put(`${apiUrl}/footer/updateFooter/${id}`, body, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const deleteFooterDataAsync = createAsyncThunk('footer/delete-footer-data', async ({ token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/footer/deleteFooter`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const makeFooterFieldsActiveAsync = createAsyncThunk('footer/toggle-footer-fields-activation', async ({ token, body, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.patch(`${apiUrl}/footer/updateFooterToggles/${id}`, body, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        console.log(error);

        return rejectWithValue(error.response.data);
    }
})

const footerSlice = createSlice({
    name: "footer",
    initialState: {
        loading: false,
        error: null,
        message: null,
        data: {
            aboutStore: "",
            isAboutStoreEnabled: false,
            taxNumber: "",
            isTaxNumberEnabled: false,
            facebookLink: "",
            isFacebookEnabled: false,
            twitterLink: "",
            isTwitterEnabled: false,
            instagramLink: "",
            isInstagramEnabled: false,
            snapchatLink: "",
            isSnapchatEnabled: false,
            tikTokLink: "",
            isTikTokEnabled: false,
            youTubeLink: "",
            isYouTubeEnabled: false,
            locationLink: "",
            isLocationEnabled: false,
            address: "",
            isAddressEnabled: false,
            phoneNumber: "",
            isPhoneEnabled: false,
            email: "",
            isEmailEnabled: false
        }
    },
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        clearMessage: (state) => {
            state.message = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Get Footer Data
            .addCase(getFooterDataAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getFooterDataAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(getFooterDataAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || "Failed to get footer data";
            })

            // Add Footer Data
            .addCase(addFooterDataAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(addFooterDataAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(addFooterDataAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || "Failed to add footer data";
            })

            // Update Footer Data
            .addCase(updateFooterDataAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateFooterDataAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(updateFooterDataAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || "Failed to update footer data";
            })

            // Delete Footer Data
            .addCase(deleteFooterDataAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteFooterDataAsync.fulfilled, (state, action) => {
                state.loading = false;
                // Reset all data fields after deletion
                state.data = {
                    aboutStore: "",
                    isAboutStoreEnabled: false,
                    taxNumber: "",
                    isTaxNumberEnabled: false,
                    facebookLink: "",
                    isFacebookEnabled: false,
                    twitterLink: "",
                    isTwitterEnabled: false,
                    instagramLink: "",
                    isInstagramEnabled: false,
                    snapchatLink: "",
                    isSnapchatEnabled: false,
                    tikTokLink: "",
                    isTikTokEnabled: false,
                    youTubeLink: "",
                    isYouTubeEnabled: false,
                    locationLink: "",
                    isLocationEnabled: false,
                    address: "",
                    isAddressEnabled: false,
                    phoneNumber: "",
                    isPhoneEnabled: false,
                    email: "",
                    isEmailEnabled: false
                };
                state.message = action.payload.message;
            })
            .addCase(deleteFooterDataAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || "Failed to delete footer data";
            })

            // Toggle Footer Fields Activation
            .addCase(makeFooterFieldsActiveAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(makeFooterFieldsActiveAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload.data;
                state.message = action.payload.message;
            })
            .addCase(makeFooterFieldsActiveAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || "Failed to toggle footer fields";
            });
    }
})

export const { clearError, clearMessage } = footerSlice.actions;
export default footerSlice.reducer;