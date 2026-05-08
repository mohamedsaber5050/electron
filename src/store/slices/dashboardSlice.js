import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";
import { logout } from "./authSlice";

export const getDashboardCountsAsync = createAsyncThunk('dashboard/get-counts', async ({ token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/AdminDashboard/GetCounts`, {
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

export const getTopSellingProductsAsync = createAsyncThunk('dashboard/top-selling-products', async ({ token, params }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/AdminDashboard/TopSellingProducts`, {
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

export const getCouponUsageStatsAsync = createAsyncThunk('dashboard/coupon-usage-stats', async ({ token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/AdminDashboard/CouponUsageStats`, {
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
export const getSalesPerDayAsync = createAsyncThunk('dashboard/sales-per-day', async ({ token, params }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/AdminDashboard/SalesPerDay`, {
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

export const getLowStockProductsAsync = createAsyncThunk('dashboard/low-stock-products', async ({ token, params }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/AdminDashboard/LowStockProducts`, {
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

export const getCurrentUserAddressesAsync = createAsyncThunk('address/get-current-user', async ({ token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/my-addresses`, {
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

const dashboardSlice = createSlice({
    name: "dashboard",
    initialState: {
        // Dashboard counts
        counts: {
            users: 0,
            products: 0,
            categories: 0,
            brands: 0,
            orders: 0,
            banners: 0,
            coupons: 0,
            deliveryMethods: 0,
            discountedProducts: 0
        },
        // Top selling products
        topSellingProducts: [],

        // Coupon usage statistics
        couponUsageStats: [],

        // Sales per day
        salesPerDay: {
            items: [],
            totalCount: 0,
            pageNumber: 1,
            pageSize: 10
        },

        // Low stock products
        lowStockProducts: [],
        // Loading states
        loading: {
            counts: false,
            topSelling: false,
            couponUsage: false,
            salesPerDay: false,
            lowStock: false
        },

        // Error states
        error: {
            counts: null,
            topSelling: null,
            couponUsage: null,
            salesPerDay: null,
            lowStock: null
        }
    }, reducers: {
        // Reset all dashboard data
        resetDashboard: (state) => {
            state.counts = {
                users: 0,
                products: 0,
                categories: 0,
                brands: 0,
                orders: 0,
                banners: 0,
                coupons: 0,
                deliveryMethods: 0,
                discountedProducts: 0
            };
            state.topSellingProducts = [];
            state.couponUsageStats = [];
            state.salesPerDay = {
                items: [],
                totalCount: 0,
                pageNumber: 1,
                pageSize: 10
            };
            state.lowStockProducts = [];
        },

        // Reset errors
        resetDashboardErrors: (state) => {
            state.error = {
                counts: null,
                topSelling: null,
                couponUsage: null,
                salesPerDay: null,
                lowStock: null
            };
        }
    },
    extraReducers: (builder) => {
        builder
            // Dashboard counts
            .addCase(getDashboardCountsAsync.pending, (state) => {
                state.loading.counts = true;
                state.error.counts = null;
            })
            .addCase(getDashboardCountsAsync.fulfilled, (state, action) => {
                state.loading.counts = false;
                if (action.payload.data) {
                    state.counts = {
                        users: action.payload.data.usersCount,
                        products: action.payload.data.productsCount,
                        categories: action.payload.data.categoriesCount,
                        brands: action.payload.data.brandsCount,
                        orders: action.payload.data.ordersCount,
                        banners: action.payload.data.bannersCount,
                        coupons: action.payload.data.couponsCount,
                        deliveryMethods: action.payload.data.deliveryMethodsCount,
                        discountedProducts: action.payload.data.discountedProductsCount
                    };
                }
            })
            .addCase(getDashboardCountsAsync.rejected, (state, action) => {
                state.loading.counts = false;
                state.error.counts = action.payload?.message || 'Failed to load dashboard counts';
            })

            // Top selling products
            .addCase(getTopSellingProductsAsync.pending, (state) => {
                state.loading.topSelling = true;
                state.error.topSelling = null;
            })
            .addCase(getTopSellingProductsAsync.fulfilled, (state, action) => {
                state.loading.topSelling = false;
                state.topSellingProducts = action.payload.data || [];
            })
            .addCase(getTopSellingProductsAsync.rejected, (state, action) => {
                state.loading.topSelling = false;
                state.error.topSelling = action.payload?.message || 'Failed to load top selling products';
            })

            // Coupon usage statistics
            .addCase(getCouponUsageStatsAsync.pending, (state) => {
                state.loading.couponUsage = true;
                state.error.couponUsage = null;
            })
            .addCase(getCouponUsageStatsAsync.fulfilled, (state, action) => {
                state.loading.couponUsage = false;
                state.couponUsageStats = action.payload.data || [];
            })
            .addCase(getCouponUsageStatsAsync.rejected, (state, action) => {
                state.loading.couponUsage = false;
                state.error.couponUsage = action.payload?.message || 'Failed to load coupon usage stats';
            })

            // Sales per day
            .addCase(getSalesPerDayAsync.pending, (state) => {
                state.loading.salesPerDay = true;
                state.error.salesPerDay = null;
            })
            .addCase(getSalesPerDayAsync.fulfilled, (state, action) => {
                state.loading.salesPerDay = false;
                if (action.payload.data) {
                    state.salesPerDay = {
                        items: action.payload.data.items || [],
                        totalCount: action.payload.data.totalCount || 0,
                        pageNumber: action.payload.data.pageNumber || 1,
                        pageSize: action.payload.data.pageSize || 10
                    };
                }
            })
            .addCase(getSalesPerDayAsync.rejected, (state, action) => {
                state.loading.salesPerDay = false;
                state.error.salesPerDay = action.payload?.message || 'Failed to load sales data';
            })

            // low stock products
            .addCase(getLowStockProductsAsync.pending, (state) => {
                state.loading.lowStock = true;
                state.error.lowStock = null;
            })
            .addCase(getLowStockProductsAsync.fulfilled, (state, action) => {
                state.loading.lowStock = false;
                state.lowStockProducts = action.payload.data || [];
            })
            .addCase(getLowStockProductsAsync.rejected, (state, action) => {
                state.loading.lowStock = false;
                state.error.lowStock = action.payload?.message || 'Failed to load low stock products';
            });
    }
});

export const { resetDashboard, resetDashboardErrors } = dashboardSlice.actions;
export default dashboardSlice.reducer;