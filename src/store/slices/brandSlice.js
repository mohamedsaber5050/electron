import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";



export const addBrandAsync = createAsyncThunk('brand/add', async ({ body, token }, { rejectWithValue }) => {
    try {
        // Create FormData and append fields
        const formData = new FormData();
        formData.append('name', body.name);

        if (body.imageFile) {
            formData.append('imageFile', body.imageFile);
        }
        const { data } = await axios.post(`${apiUrl}/adminBrand/createBrand`, formData, {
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

export const updateBrandAsync = createAsyncThunk('brand/update', async ({ body, token, id }, { rejectWithValue }) => {
    try {
        // Create FormData and append fields
        const formData = new FormData();
        formData.append('name', body.name);

        if (body.imageFile) {
            formData.append('imageFile', body.imageFile);
        }

        const { data } = await axios.put(`${apiUrl}/adminBrand/updateBrand/${id}`, formData, {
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

export const deleteBrandAsync = createAsyncThunk('brand/delete', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/adminBrand/deleteBrand/${id}`, {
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

export const getAllBrandsAsync = createAsyncThunk('brand/get-all', async ({ token, params }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/brand/getAllBrands`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            params
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})

export const getOneBrandAsync = createAsyncThunk('brand/get-one', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/brand/getBrandById/${id}`, {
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

export const getBrandWithProductsAsync = createAsyncThunk('brand/get-products', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/brand/getBrandWithProducts/${id}`, {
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

const addressSlice = createSlice({
    name: "brand",
    initialState: {
        brands: [],
        brand: {},
        paginationData: {
            pageNumber: null,
            pageSize: null,
            totalCount: null,
        },
        brandWithProducts: null,
        message: null,
        isLoading: false,
        error: null,
        statusCode: null,
        status: null,
    },
    extraReducers: (builder) => {
        builder
            // Handle addBrandAsync
            .addCase(addBrandAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(addBrandAsync.fulfilled, (state, { payload }) => {
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
                // Optionally: state.brands.push(payload.data);
            })
            .addCase(addBrandAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to add brand";
            })

            // Handle updateBrandAsync
            .addCase(updateBrandAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(updateBrandAsync.fulfilled, (state, { payload }) => {
                const updatedBrand = payload.data;
                state.brands = state.brands.map(b => b.id === updatedBrand.id ? updatedBrand : b);
                if (state.brand.id === updatedBrand.id) {
                    state.brand = updatedBrand;
                }
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(updateBrandAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to update brand";
            })

            // Handle deleteBrandAsync
            .addCase(deleteBrandAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(deleteBrandAsync.fulfilled, (state, { payload, meta }) => {
                const { id } = meta.arg;
                state.brands = state.brands.filter(b => b.id !== id);
                if (state.brand.id === id) {
                    state.brand = {};
                }
                if (state.brandWithProducts && state.brandWithProducts.id === id) {
                    state.brandWithProducts = null;
                }
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(deleteBrandAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to delete brand";
            })

            // Handle getAllBrandsAsync
            .addCase(getAllBrandsAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getAllBrandsAsync.fulfilled, (state, { payload }) => {
                state.brands = payload.data.items;
                state.paginationData = {
                    pageNumber: payload.data.pageNumber,
                    pageSize: payload.data.pageSize,
                    totalCount: payload.data.totalCount
                };
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
                state.status = "done";
            })
            .addCase(getAllBrandsAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to fetch brands";
            })

            // Handle getOneBrandAsync
            .addCase(getOneBrandAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getOneBrandAsync.fulfilled, (state, { payload }) => {
                state.brand = payload.data;
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(getOneBrandAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to fetch brand";
            })

            // Handle getBrandWithProductsAsync
            .addCase(getBrandWithProductsAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getBrandWithProductsAsync.fulfilled, (state, { payload }) => {
                state.brandWithProducts = payload.data;
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(getBrandWithProductsAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to fetch brand with products";
            });
    }
})


export default addressSlice.reducer;


