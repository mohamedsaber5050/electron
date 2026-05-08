import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";
import { logout } from "./authSlice";

// Create Order
export const createOrder = createAsyncThunk(
    'orders/create',
    async ({ body, token }, { rejectWithValue }) => {
        try {
            const { data } = await axios.post(`${apiUrl}/Order/CreateOrder`, body, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            return data;
        } catch (err) {
            return rejectWithValue(err.response);
        }
    }
);

// Create Order
export const toggleIsPaid = createAsyncThunk(
    'orders/toggle-isPaid',
    async ({ token, id }, { rejectWithValue }) => {
        try {
            const { data } = await axios.patch(`${apiUrl}/AdminOrder/${id}/PaymentStatus`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            return data;
        } catch (err) {
            return rejectWithValue(err.response);
        }
    }
);
// payment status
export const paymentStatus = createAsyncThunk(
    'payment/status',
    async ({ resourcePath, token }, { rejectWithValue }) => {
        try {
            const { data } = await axios.get(`${apiUrl}/payment/status`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                params: {
                    resourcePath,
                }
            });
            return data;
        } catch (err) {
            return rejectWithValue(err.response);
        }
    }
);

// Get My Orders
export const getMyOrders = createAsyncThunk(
    'orders/getMyOrders',
    async ({ token, params }, { rejectWithValue, dispatch }) => {
        try {
            const { data } = await axios.get(`${apiUrl}/Order/GetMyOrders`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                params
            });
            return data;
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch(logout());
            }
            return rejectWithValue(err.response);
        }
    }
);

// Get Order Details
export const getOrderDetails = createAsyncThunk(
    'orders/getOrderDetails',
    async ({ orderId, token }, { rejectWithValue, dispatch }) => {
        try {
            const { data } = await axios.get(`${apiUrl}/Order/GetOrderDetails/${orderId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            });
            return data;
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch(logout());
            }
            return rejectWithValue(err.response);
        }
    }
);

// Get All Orders for Admin
export const getAllOrders = createAsyncThunk(
    'orders/get-all',
    async ({ token, params }, { rejectWithValue, dispatch }) => {
        try {
            const { data } = await axios.get(`${apiUrl}/AdminOrder/GetAllOrders`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                params
            });
            return data;
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch(logout());
            }
            return rejectWithValue(err.response);
        }
    }
);

// Get Order Details for Admin
export const getOrderDetailsForAdmin = createAsyncThunk(
    'orders/get-order-details-for-admin',
    async ({ token, orderId }, { rejectWithValue, dispatch }) => {
        try {
            const { data } = await axios.get(`${apiUrl}/AdminOrder/GetOrderDetails/${orderId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            return data;
        } catch (err) {
            if (err.response?.status === 401) {
                dispatch(logout());
            }
            return rejectWithValue(err.response);
        }
    }
);

// Update Order Status (Admin)
export const updateOrderStatus = createAsyncThunk(
    'orders/update-order-status-for-admin',
    async ({ token, body }, { rejectWithValue }) => {
        try {
            const { data } = await axios.put(`${apiUrl}/AdminOrder/UpdateOrderStatus/`, body, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            return data;
        } catch (err) {
            return rejectWithValue(err.response);
        }
    }
);

// Print Order Invoice
export const printOrderInvoice = createAsyncThunk(
    'orders/print-invoice',
    async ({ orderId, token }, { rejectWithValue }) => {
        try {
            const { data } = await axios.get(`${apiUrl}/AdminOrder/${orderId}/invoice`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                responseType: 'blob',
            });
            return data;
        } catch (err) {
            return rejectWithValue(err.response);
        }
    }
);

const ordersSlice = createSlice({
    name: 'orders',
    initialState: {
        orders: [],
        userOrders: [],
        currentOrder: null,
        paymentStatus: null,
        isLoading: false,
        error: null,
        message: null,
        statusCode: null,
        paginationData: {
            totalCount: null,
            pageNumber: null,
            pageSize: null,
        }
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Create Order
            .addCase(createOrder.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(createOrder.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
                // Note: New order not added to orders list here; assumed to be fetched separately via getMyOrders
            })
            .addCase(createOrder.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // Get My Orders
            .addCase(getMyOrders.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getMyOrders.fulfilled, (state, action) => {
                state.isLoading = false;
                // Assuming response structure: { data: { paginatedItems: { items, totalCount, pageNumber, pageSize } } }
                state.userOrders = action.payload.data.items;
                state.paginationData = {
                    totalCount: action.payload.data.totalCount,
                    pageNumber: action.payload.data.pageNumber,
                    pageSize: action.payload.data.pageSize,
                };
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(getMyOrders.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // Get Order Details
            .addCase(getOrderDetails.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getOrderDetails.fulfilled, (state, action) => {
                state.isLoading = false;
                // Assuming response structure: { data: orderDetails }
                state.currentOrder = action.payload.data;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(getOrderDetails.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // Get All Orders for Admin
            .addCase(getAllOrders.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getAllOrders.fulfilled, (state, action) => {
                state.isLoading = false;
                // Assuming response structure similar to getMyOrders
                state.orders = action.payload.data.items;
                state.paginationData = {
                    totalCount: action.payload.data.totalCount,
                    pageNumber: action.payload.data.pageNumber,
                    pageSize: action.payload.data.pageSize,
                };
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(getAllOrders.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // Get Order Details for Admin
            .addCase(getOrderDetailsForAdmin.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getOrderDetailsForAdmin.fulfilled, (state, action) => {
                state.isLoading = false;
                // Assuming response structure: { data: orderDetails }
                state.currentOrder = action.payload.data;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(getOrderDetailsForAdmin.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // Update Order Status (Admin)
            .addCase(updateOrderStatus.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(updateOrderStatus.fulfilled, (state, action) => {
                state.isLoading = false;
                // You may need to update order status in orders list or currentOrder if needed
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(updateOrderStatus.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Payment Status reducers
            .addCase(paymentStatus.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                state.message = null;
                state.paymentStatus = null;
            })
            .addCase(paymentStatus.fulfilled, (state, action) => {
                state.isLoading = false;
                state.paymentStatus = {
                    isPaid: action.payload.data?.isPaid,
                    description: action.payload.data?.description,
                    code: action.payload.data?.code
                };
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(paymentStatus.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.paymentStatus = null;
            })
    },
});

export default ordersSlice.reducer;
