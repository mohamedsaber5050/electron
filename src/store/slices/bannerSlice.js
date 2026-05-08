import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";

export const getAllBannersImagesAsync = createAsyncThunk('banner/get-all-images', async ({ token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/slider/GetAllSliderImages`, {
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

export const getAllBannersAsync = createAsyncThunk('banner/get-all', async ({ token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/slider/GetAllSliders`, {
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

export const addBannerAsync = createAsyncThunk('banner/add', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/adminSlider/createSlider`, body, {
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

export const updateBannerAsync = createAsyncThunk('banner/update', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.put(`${apiUrl}/adminSlider/UpdateSlider`, body, {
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

export const addBannerImageAsync = createAsyncThunk('banner/add-image', async ({ body, token }, { rejectWithValue }) => {
    try {
        const formData = new FormData();
        // Handle top-level fields
        Object.keys(body).forEach(key => {
            formData.append(key, body[key]);
        });
        const { data } = await axios.post(`${apiUrl}/adminSlider/AddSliderImage`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const updateBannerImageAsync = createAsyncThunk('banner/update-image', async ({ body, token }, { rejectWithValue }) => {
    try {
        const formData = new FormData();
        // Handle top-level fields
        Object.keys(body).forEach(key => {
            formData.append(key, body[key]);
        });
        const { data } = await axios.put(`${apiUrl}/adminSlider/UpdateSliderImage`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const deleteBannerImageAsync = createAsyncThunk('banner/delete-image', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/adminSlider/deleteSliderImage`, {
            data: body,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const deleteAllBannerImagesAsync = createAsyncThunk('banner/delete-all-image', async ({ sliderId, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/adminSlider/DeleteAllSliderImages/${sliderId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})
export const deleteBannerAsync = createAsyncThunk('banner/delete-banner', async ({ sliderId, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/adminSlider/DeleteSlider/${sliderId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

const bannerSlice = createSlice({
    name: "banner",
    initialState: {
        banners: [],
        bannerImages: [],
        message: null,
        isLoading: false,
        error: null,
        statusCode: null,
        status: null,
    },
    extraReducers: (builder) => {
        builder
            // Get All Banners
            .addCase(getAllBannersAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(getAllBannersAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.banners = action.payload.data;
                state.message = action.payload.message || 'Banners fetched successfully';
                state.statusCode = action.payload.statusCode || 200;
                state.status = 'success';
            })
            .addCase(getAllBannersAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload?.message || 'Failed to fetch banners';
                state.statusCode = action.payload?.statusCode || 500;
                state.status = 'error';
            })
            // Get All Banners Images
            .addCase(getAllBannersImagesAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(getAllBannersImagesAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.bannerImages = action.payload.data;
                state.message = action.payload.message || 'Banners fetched successfully';
                state.statusCode = action.payload.statusCode || 200;
                state.status = 'success';
            })
            .addCase(getAllBannersImagesAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload?.message || 'Failed to fetch banners';
                state.statusCode = action.payload?.statusCode || 500;
                state.status = 'error';
            })
            // Add Banner
            .addCase(addBannerAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(addBannerAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.banners = [...state.banners, action.payload];
                state.message = action.payload.message || 'Banner added successfully';
                state.statusCode = action.payload.statusCode || 201;
                state.status = 'success';
            })
            .addCase(addBannerAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload?.message || 'Failed to add banner';
                state.statusCode = action.payload?.statusCode || 500;
                state.status = 'error';
            })
            // Update Banner
            .addCase(updateBannerAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(updateBannerAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.banners = state.banners.map(banner =>
                    banner.id === action.payload.id ? action.payload : banner
                );
                state.message = action.payload.message || 'Banner updated successfully';
                state.statusCode = action.payload.statusCode || 200;
                state.status = 'success';
            })
            .addCase(updateBannerAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload?.message || 'Failed to update banner';
                state.statusCode = action.payload?.statusCode || 500;
                state.status = 'error';
            })
            // Add Banner Image
            .addCase(addBannerImageAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(addBannerImageAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.banners = state.banners.map(banner =>
                    banner.id === action.payload.sliderId
                        ? { ...banner, images: [...(banner.images || []), action.payload] }
                        : banner
                );
                state.message = action.payload.message || 'Banner image added successfully';
                state.statusCode = action.payload.statusCode || 201;
                state.status = 'success';
            })
            .addCase(addBannerImageAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload?.message || 'Failed to add banner image';
                state.statusCode = action.payload?.statusCode || 500;
                state.status = 'error';
            })
            // Update Banner Image
            .addCase(updateBannerImageAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(updateBannerImageAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.banners = state.banners.map(banner =>
                    banner.id === action.payload.sliderId
                        ? {
                            ...banner,
                            images: banner.images.map(img =>
                                img.id === action.payload.id ? action.payload : img
                            )
                        }
                        : banner
                );
                state.message = action.payload.message || 'Banner image updated successfully';
                state.statusCode = action.payload.statusCode || 200;
                state.status = 'success';
            })
            .addCase(updateBannerImageAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload?.message || 'Failed to update banner image';
                state.statusCode = action.payload?.statusCode || 500;
                state.status = 'error';
            })
            // Delete Banner 
            .addCase(deleteBannerAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(deleteBannerAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.banners = state.banners.filter(banner => banner.id !== action.meta.arg.sliderId);
                state.message = action.payload.message || 'Banner deleted successfully';
                state.statusCode = action.payload.statusCode || 200;
                state.status = 'success';
            })
            .addCase(deleteBannerAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload?.message || 'Failed to delete banner image';
                state.statusCode = action.payload?.statusCode || 500;
                state.status = 'error';
            })
            // Delete Banner Image
            .addCase(deleteBannerImageAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(deleteBannerImageAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.banners = state.banners.map(banner =>
                    banner.id === action.payload.sliderId
                        ? { ...banner, images: banner.images.filter(img => img.id !== action.payload.id) }
                        : banner
                );
                state.message = action.payload.message || 'Banner image deleted successfully';
                state.statusCode = action.payload.statusCode || 200;
                state.status = 'success';
            })
            .addCase(deleteBannerImageAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload?.message || 'Failed to delete banner image';
                state.statusCode = action.payload?.statusCode || 500;
                state.status = 'error';
            })
            // Delete All Banner Images
            .addCase(deleteAllBannerImagesAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                state.message = null;
            })
            .addCase(deleteAllBannerImagesAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.banners = state.banners.map(banner =>
                    banner.id === action.payload.sliderId
                        ? { ...banner, images: [] }
                        : banner
                );
                state.message = action.payload.message || 'All banner images deleted successfully';
                state.statusCode = action.payload.statusCode || 200;
                state.status = 'success';
            })
            .addCase(deleteAllBannerImagesAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload?.message || 'Failed to delete all banner images';
                state.statusCode = action.payload?.statusCode || 500;
                state.status = 'error';
            });
    }
})

export default bannerSlice.reducer;