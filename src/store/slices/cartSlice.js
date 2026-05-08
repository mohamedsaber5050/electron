import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";
import { logout } from "./authSlice";

// Add this helper function at the top of the file
const calculateCartTotal = (items) => {
    if (!items || items.length === 0) return 0;
    return items.reduce((total, item) => {
        const price = item.discountedPrice !== null ? item.discountedPrice : item.originalPrice;
        return total + (price * item.quantity);
    }, 0);
};

// Utility function to create serializable error
const createSerializableError = (error) => {
    if (!error.response) return { message: error.message };

    return {
        status: error.response.status,
        data: error.response.data,
        message: error.response.data?.message || error.message,
    };
};


// Add to Cart
export const addToCart = createAsyncThunk('cart/add', async ({ body, token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/cart/addToCart`, body, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        if (err.response?.status === 401) {
            dispatch(logout());
        }
        return rejectWithValue(createSerializableError(err));
    }
});

// Remove from Cart
export const removeFromCart = createAsyncThunk('cart/remove', async ({ id, token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/cart/removeCartItem/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        if (err.response?.status === 401) {
            dispatch(logout());
        }
        return rejectWithValue(createSerializableError(err));
    }
});

// Update Cart Item
export const updateCartItem = createAsyncThunk('cart/update', async ({ body, token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.put(`${apiUrl}/cart/updateCartItem`, body, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        return data;
    } catch (err) {
        if (err.response?.status === 401) {
            dispatch(logout());
        }
        return rejectWithValue(createSerializableError(err));
    }
});

// Clear the Cart
export const clearCart = createAsyncThunk('cart/empty', async ({ token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/cart/clearCart`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        if (err.response?.status === 401) {
            dispatch(logout());
        }
        return rejectWithValue(createSerializableError(err));
    }
});

// Get User Cart
export const GetUserCart = createAsyncThunk(
    'cart/getUserCart',
    async ({ token }, { rejectWithValue, dispatch }) => {
        try {
            const { data } = await axios.get(`${apiUrl}/cart/getUserCart`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            return data;
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch(logout());
            }
            return rejectWithValue(createSerializableError(err));
        }
    }
);

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        cart: null,
        cartProducts: [],
        isLoading: false,
        error: null,
        message: null,
        statusCode: null,
        totalAmount: 0,
        paginationData: {
            totalCount: null,
            pageNumber: null,
            pageSize: null,
        }
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Add to Cart
            .addCase(addToCart.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(addToCart.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;

                // Add to cart immediately
                if (!state.cartProducts.some(item => item.productId === action.meta.arg.body.productId)) {
                    state.cartProducts.push({
                        productId: action.meta.arg.body.productId,
                        ...action.meta.arg.productData
                    });
                }
            })
            .addCase(addToCart.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // Remove from Cart
            .addCase(removeFromCart.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(removeFromCart.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
                state.cartProducts = state.cartProducts.filter(
                    item => item.productId !== action.meta.arg.id
                );

                state.totalAmount = calculateCartTotal(state.cartProducts);
            })
            .addCase(removeFromCart.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // Update Cart Item
            .addCase(updateCartItem.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(updateCartItem.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;

                // Update the specific cart item
                const index = state.cartProducts.findIndex(
                    item => item.productId === action.meta.arg.body.productId
                );

                if (index !== -1) {
                    state.cartProducts[index] = {
                        ...state.cartProducts[index],
                        ...action.meta.arg.body
                    };
                    state.totalAmount = calculateCartTotal(state.cartProducts);
                }
            })
            .addCase(updateCartItem.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // Clear Cart
            .addCase(clearCart.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(clearCart.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
                state.cart = null;
                state.cartProducts = [];
                state.totalAmount = 0; // Reset total
            })
            .addCase(clearCart.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // Get User Cart
            .addCase(GetUserCart.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(GetUserCart.fulfilled, (state, action) => {
                state.isLoading = false;
                state.cart = action.payload;
                state.totalAmount = action.payload.data.totalAmount;
                state.cartProducts = action.payload.data.paginatedItems.items;
                state.paginationData = {
                    pageNumber: action.payload.data.paginatedItems.pageNumber,
                    pageSize: action.payload.data.paginatedItems.pageSize,
                    totalCount: action.payload.data.paginatedItems.totalCount
                };
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(GetUserCart.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            });
    },
});

export default cartSlice.reducer;