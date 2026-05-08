import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";



export const addCategoryAsync = createAsyncThunk('category/add', async ({ body, token }, { rejectWithValue }) => {
    try {
        const formData = new FormData();
        for (const key in body) {
            formData.append(key, body[key]);
        }
        const { data } = await axios.post(`${apiUrl}/adminCategory/createCategory`, formData, {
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

export const updateCategoryAsync = createAsyncThunk('category/update', async ({ body, token }, { rejectWithValue }) => {
    try {
        const formData = new FormData();
        for (const key in body) {
            formData.append(key, body[key]);
        }
        const { data } = await axios.put(`${apiUrl}/adminCategory/updateCategory`, formData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        })
        return data
    } catch (error) {
        // Enhanced error logging
        return rejectWithValue(error.response.data);
    }
})

export const deleteCategoryAsync = createAsyncThunk('category/delete', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/adminCategory/deleteCategory/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        // Enhanced error logging
        return rejectWithValue(error.response?.data || { message: 'Unknown error' });
    }
})

export const getAllCategoriesAsync = createAsyncThunk('category/get-all', async ({ token, params }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/category/getAllCategories`, {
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

export const getOneCategoryAsync = createAsyncThunk('category/get-one', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/category/getCategoryById/${id}`, {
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

export const getCategoryProductsAsync = createAsyncThunk('category/get-products', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/category/getCategoryProducts/${id}`, {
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

const categorySlice = createSlice({
    name: "category",
    initialState: {
        categories: [],
        category: {},
        paginationData: {
            pageNumber: null,
            pageSize: null,
            totalCount: null,
        },
        categoryWithProducts: null,
        message: null,
        isLoading: false,
        error: null,
        statusCode: null,
        status: null,
    },
    extraReducers: (builder) => {
        builder
            // Handle addCategoryAsync
            .addCase(addCategoryAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(addCategoryAsync.fulfilled, (state, { payload }) => {
                state.categories.push(payload.data);
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(addCategoryAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to add category";
            })

            // Handle updateCategoryAsync
            .addCase(updateCategoryAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(updateCategoryAsync.fulfilled, (state, { payload }) => {
                const updatedCategory = payload.data;
                state.categories = state.categories.map(cat =>
                    cat.id === updatedCategory.id ? updatedCategory : cat
                );
                if (state.category.id === updatedCategory.id) {
                    state.category = updatedCategory;
                }
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(updateCategoryAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to update category";
            })

            // Handle deleteCategoryAsync
            .addCase(deleteCategoryAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(deleteCategoryAsync.fulfilled, (state, { payload, meta }) => {
                const { id } = meta.arg;
                state.categories = state.categories.filter(cat => cat.id !== id);
                if (state.category.id === id) state.category = {};
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(deleteCategoryAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to delete category";
            })

            // Handle getAllCategoriesAsync
            .addCase(getAllCategoriesAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getAllCategoriesAsync.fulfilled, (state, { payload }) => {
                state.categories = payload.data.items;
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
            .addCase(getAllCategoriesAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to fetch categories";
            })

            // Handle getOneCategoryAsync
            .addCase(getOneCategoryAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getOneCategoryAsync.fulfilled, (state, { payload }) => {
                state.category = payload.data;
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(getOneCategoryAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to fetch category";
            })

            // Handle getCategoryProductsAsync
            .addCase(getCategoryProductsAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getCategoryProductsAsync.fulfilled, (state, { payload }) => {
                state.categoryWithProducts = payload.data;
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(getCategoryProductsAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to fetch category products";
            });
    }
})

export default categorySlice.reducer;


