import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";
import { logout } from "./authSlice";



export const addProductAsync = createAsyncThunk('product/add', async ({ body, token }, { rejectWithValue }) => {
    try {

        const formData = new FormData();
        // Handle top-level fields
        Object.keys(body).forEach(key => {
            if (key === 'discount') {
                // Append discount fields individually
                Object.keys(body[key]).forEach(discountKey => {
                    formData.append(`discount.${discountKey}`, body[key][discountKey]);
                });
            } else {
                formData.append(key, body[key]);
            }
        });

        const { data } = await axios.post(`${apiUrl}/adminProduct/createProduct`, formData, {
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

export const updateProductAsync = createAsyncThunk('product/update', async ({ body, token }, { rejectWithValue }) => {
    try {
        const formData = new FormData();
        // Handle top-level fields
        Object.keys(body).forEach(key => {
            if (key === 'discount') {
                // Append discount fields individually
                Object.keys(body[key]).forEach(discountKey => {
                    formData.append(`discount.${discountKey}`, body[key][discountKey]);
                });
            } else {
                formData.append(key, body[key]);
            }
        });
        const { data } = await axios.put(`${apiUrl}/adminProduct/updateProduct`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        console.log(error);
        
        return rejectWithValue(error.response.data);
    }
})

export const deleteProductAsync = createAsyncThunk('product/delete', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/adminProduct/deleteProduct/${id}`, {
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

export const deleteMultiProductsAsync = createAsyncThunk('product/delete-multi', async ({ token, ids }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/adminProduct/DeleteMultipleProducts`, {
            data: ids,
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

export const getOneProductForAdminAsync = createAsyncThunk('product/get-one-for-admin', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/adminProduct/getProductDetailsForAdmin/${id}`, {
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

export const getAllProductDetailsForAdminsAsync = createAsyncThunk('product/get-all-for-admin', async ({ token, params }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/adminProduct/getAllProductDetailsForAdmin`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            params
        })
        return data
    } catch (error) {
        if (error.response?.status === 401) {
            dispatch(logout());
        }
        return rejectWithValue(error.response.data);
    }
})

export const addOrUpdateDiscountAsync = createAsyncThunk('product/add-or-update-discount', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/adminProduct/addOrUpdateDiscount/${id}`, {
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

export const removeDiscountAsync = createAsyncThunk('product/remove-discount', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/adminProduct/removeDiscount/${id}`, {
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

export const getBrandWithProductsAsync = createAsyncThunk('product/get-products', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/adminProduct/getBrandWithProducts/${id}`, {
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

export const getAllProductsAsync = createAsyncThunk('product/get-all', async ({ token, params }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/product/getAllProducts`, {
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

export const getOneProductAsync = createAsyncThunk('product/get-one', async ({ token, id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/product/getProductById/${id}`, {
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

export const getDiscountedProductsAsync = createAsyncThunk('product/get-discounted-products', async ({ token, params }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/product/getDiscountedProducts`, {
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

export const exportExcelProductsAsync = createAsyncThunk('product/export-excel-products', async ({ token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/AdminProduct/exportProductsToExcel`, {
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

export const importProductsFromExcel = createAsyncThunk('product/import', async ({ token, file }, { rejectWithValue }) => {
    try {
        const formData = new FormData();
        formData.append('file', file);  // Assuming file is a File object
        const { data } = await axios.post(`${apiUrl}/AdminProduct/import`, formData, {
            headers: {
                'Content-Type': 'multipart/formdata',
                'Authorization': `Bearer ${token}`
            }
        })
        return data
    } catch (error) {
        return rejectWithValue(error.response.data);
    }
})


const productSlice = createSlice({
    name: "product",
    initialState: {
        products: [],
        offerProducts: [],
        productsForAdmin: [],
        product: {},
        productForAdmin: {},
        brandWithProducts: null,
        message: null,
        isLoading: false,
        error: null,
        statusCode: null,
        status: null,
        paginationData: {
            pageNumber: null,
            pageSize: null,
            totalCount: null,
        },
        exportStatus: null,   // 'loading', 'success', 'error'
        importStatus: null,   // 'loading', 'success', 'error'
        exportError: null,
        importError: null,
    },
    extraReducers: (builder) => {
        builder
            .addCase(getAllProductsAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getAllProductsAsync.fulfilled, (state, { payload }) => {
                state.products = payload.data.items;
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
            .addCase(getAllProductsAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to fetch products";
            })

            // Handle addProductAsync
            .addCase(addProductAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(addProductAsync.fulfilled, (state, { payload }) => {
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(addProductAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to add product";
            })

            // Handle updateProductAsync
            .addCase(updateProductAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(updateProductAsync.fulfilled, (state, { payload }) => {
                const updatedProduct = payload.data;
                // Update products list if present
                state.products = state.products.map(p =>
                    p.id === updatedProduct.id ? updatedProduct : p
                );
                // Update admin products list if present
                state.productsForAdmin = state.productsForAdmin.map(p =>
                    p.id === updatedProduct.id ? updatedProduct : p
                );
                // Update current product if it's the updated one
                if (state.product.id === updatedProduct.id) {
                    state.product = updatedProduct;
                }
                if (state.productForAdmin.id === updatedProduct.id) {
                    state.productForAdmin = updatedProduct;
                }
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(updateProductAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to update product";
            })

            // Handle deleteProductAsync
            .addCase(deleteProductAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(deleteProductAsync.fulfilled, (state, { payload, meta }) => {
                const { id } = meta.arg;
                state.products = state.products.filter(p => p.id !== id);
                state.productsForAdmin = state.productsForAdmin.filter(p => p.id !== id);
                state.offerProducts = state.offerProducts.filter(p => p.id !== id);
                if (state.product.id === id) state.product = {};
                if (state.productForAdmin.id === id) state.productForAdmin = {};
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(deleteProductAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to delete product";
            })

            .addCase(deleteMultiProductsAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(deleteMultiProductsAsync.fulfilled, (state, { payload, meta }) => {
                const { ids } = meta.arg;

                if (payload.data) {
                    state.products = state.products.filter(p => !ids.includes(p.id));
                    state.productsForAdmin = state.productsForAdmin.filter(p => !ids.includes(p.id));
                    state.offerProducts = state.offerProducts.filter(p => !ids.includes(p.id));

                    // Reset current product if it was deleted
                    if (ids.includes(state.product.id)) state.product = {};
                    if (ids.includes(state.productForAdmin.id)) state.productForAdmin = {};
                }

                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(deleteMultiProductsAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to delete products";
                state.statusCode = payload?.statusCode || null;
            })

            // Handle getOneProductForAdminAsync
            .addCase(getOneProductForAdminAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getOneProductForAdminAsync.fulfilled, (state, { payload }) => {
                state.productForAdmin = payload.data;
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(getOneProductForAdminAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to fetch product details";
            })

            // Handle getAllProductDetailsForAdminsAsync
            .addCase(getAllProductDetailsForAdminsAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getAllProductDetailsForAdminsAsync.fulfilled, (state, { payload }) => {
                state.productsForAdmin = payload.data.items;
                state.paginationData = {
                    pageNumber: payload.data.pageNumber,
                    pageSize: payload.data.pageSize,
                    totalCount: payload.data.totalCount
                };
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(getAllProductDetailsForAdminsAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to fetch admin products";
            })

            // Handle addOrUpdateDiscountAsync
            .addCase(addOrUpdateDiscountAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(addOrUpdateDiscountAsync.fulfilled, (state, { payload, meta }) => {
                const updatedProduct = payload.data;
                const { id } = meta.arg;

                // Update products
                state.products = state.products.map(p =>
                    p.id === id ? { ...p, discount: updatedProduct.discount } : p
                );

                // Update admin products
                state.productsForAdmin = state.productsForAdmin.map(p =>
                    p.id === id ? updatedProduct : p
                );

                // Update current product if it's the same
                if (state.product.id === id) {
                    state.product = { ...state.product, discount: updatedProduct.discount };
                }
                if (state.productForAdmin.id === id) {
                    state.productForAdmin = updatedProduct;
                }

                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(addOrUpdateDiscountAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to update discount";
            })

            // Handle removeDiscountAsync
            .addCase(removeDiscountAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(removeDiscountAsync.fulfilled, (state, { payload, meta }) => {
                const { id } = meta.arg;
                const updatedProduct = payload.data;

                // Update products
                state.products = state.products.map(p =>
                    p.id === id ? { ...p, discount: null } : p
                );

                // Update admin products
                state.productsForAdmin = state.productsForAdmin.map(p =>
                    p.id === id ? updatedProduct : p
                );

                // Update current product if it's the same
                if (state.product.id === id) {
                    state.product = { ...state.product, discount: null };
                }
                if (state.productForAdmin.id === id) {
                    state.productForAdmin = updatedProduct;
                }

                // Remove from offerProducts if present
                state.offerProducts = state.offerProducts.filter(p => p.id !== id);

                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(removeDiscountAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to remove discount";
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
                state.error = payload?.message || "Failed to fetch brand products";
            })

            // Handle getOneProductAsync
            .addCase(getOneProductAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getOneProductAsync.fulfilled, (state, { payload }) => {
                state.product = payload.data;
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(getOneProductAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to fetch product";
            })

            // Handle getDiscountedProductsAsync
            .addCase(getDiscountedProductsAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getDiscountedProductsAsync.fulfilled, (state, { payload }) => {
                state.offerProducts = payload.data.items;
                state.paginationData = {
                    pageNumber: payload.data.pageNumber,
                    pageSize: payload.data.pageSize,
                    totalCount: payload.data.totalCount
                };
                state.isLoading = false;
                state.message = payload.message;
                state.statusCode = payload.statusCode;
            })
            .addCase(getDiscountedProductsAsync.rejected, (state, { payload }) => {
                state.isLoading = false;
                state.error = payload?.message || "Failed to fetch discounted products";
            })

            // Handle exportExcelProductsAsync
            .addCase(exportExcelProductsAsync.pending, (state) => {
                state.exportStatus = 'loading';
                state.exportError = null;
            })
            .addCase(exportExcelProductsAsync.fulfilled, (state) => {
                state.exportStatus = 'success';
                // Note: The actual file download should be handled in the component
            })
            .addCase(exportExcelProductsAsync.rejected, (state, { payload }) => {
                state.exportStatus = 'error';
                state.exportError = payload?.message || "Failed to export products";
            })

            // Handle importProductsFromExcel
            .addCase(importProductsFromExcel.pending, (state) => {
                state.importStatus = 'loading';
                state.importError = null;
            })
            .addCase(importProductsFromExcel.fulfilled, (state, { payload }) => {
                state.importStatus = 'success';
                state.message = payload.message || "Products imported successfully";
                state.statusCode = payload.statusCode;

                // Optionally trigger products refresh
                state.products = [];
                state.productsForAdmin = [];
            })
            .addCase(importProductsFromExcel.rejected, (state, { payload }) => {
                state.importStatus = 'error';
                state.importError = payload?.message || "Failed to import products";
            });
    }
})


export default productSlice.reducer;


