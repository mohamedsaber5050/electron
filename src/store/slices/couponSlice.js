import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { apiUrl } from '../../utils/constants';
import { logout } from './authSlice';

// admin coupons create
export const createCouponAsync = createAsyncThunk('coupon/create', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/AdminCoupons/Create`, body, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        return rejectWithValue(err.response.data);
    }
});

// admin coupons update
export const updateCouponAsync = createAsyncThunk('coupon/update', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.put(`${apiUrl}/AdminCoupons/Update`, body, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        return rejectWithValue(err.response.data);
    }
});

// admin coupons delete
export const deleteCouponAsync = createAsyncThunk('coupon/delete', async ({ id, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/AdminCoupons/delete/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        return rejectWithValue(err.response.data);
    }
});

// admin coupons get all
export const getAllCouponsAsync = createAsyncThunk('coupon/get-all', async ({ token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/AdminCoupons/All`, {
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
        return rejectWithValue(err.response.data);
    }
});

// admin coupons get one
export const getCouponAsync = createAsyncThunk('coupon/get-one', async ({ id, token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/AdminCoupons/Details/${id}`, {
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
        return rejectWithValue(err.response.data);
    }
});

// coupons

// get coupon by code
export const getCouponByCodeAsync = createAsyncThunk('coupon/get-by-code', async ({ code, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/Coupons/GetByCode/${code}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        return rejectWithValue(err.response.data);
    }
});

// check coupon code is valid
export const checkCouponCodeAsync = createAsyncThunk('coupon/check-code', async ({ code, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/Coupons/IsValid/${code}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        return rejectWithValue(err.response.data);
    }
});

// user coupons

// get user available coupons
export const getUserCouponsAsync = createAsyncThunk('coupon/user-coupon-available', async ({ token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/UserCoupons/available`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        return rejectWithValue(err.response.data);
    }
});

// use coupon
export const useCouponAsync = createAsyncThunk('coupon/user-coupon-use', async ({ couponId, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/UserCoupons/use/${couponId}`, null, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        return rejectWithValue(err.response.data);
    }
});

// user used coupons
export const getUserUsedCouponsAsync = createAsyncThunk('coupon/user-coupons-used', async ({ token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/UserCoupons/used`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        return rejectWithValue(err.response.data);
    }
});

const initialState = {
    // Admin state
    adminCoupons: [],
    adminCouponDetails: null,

    // User coupons state
    userAvailableCoupons: [],
    userUsedCoupons: null,

    // Coupon validation state
    couponByCode: null,
    couponCheck: {
        isValid: false,
        checked: false
    },

    // Status flags
    loading: {
        create: false,
        update: false,
        delete: false,
        getAll: false,
        getOne: false,
        getByCode: false,
        checkCode: false,
        getUserAvailable: false,
        useCoupon: false,
        getUserUsed: false,
    },

    // Error states
    errors: {
        create: null,
        update: null,
        delete: null,
        getAll: null,
        getOne: null,
        getByCode: null,
        checkCode: null,
        getUserAvailable: null,
        useCoupon: null,
        getUserUsed: null,
    }
};

const couponSlice = createSlice({
    name: 'coupon',
    initialState,
    reducers: {
        resetCouponState: (state) => {
            state.couponByCode = null;
            state.couponCheck = { isValid: false, checked: false };
        },
        resetCouponErrors: (state) => {
            Object.keys(state.errors).forEach(key => {
                state.errors[key] = null;
            });
        }
    },
    extraReducers: (builder) => {
        // Admin Coupon Operations
        builder
            .addCase(createCouponAsync.pending, (state) => {
                state.loading.create = true;
                state.errors.create = null;
            })
            .addCase(createCouponAsync.fulfilled, (state) => {
                state.loading.create = false;
            })
            .addCase(createCouponAsync.rejected, (state, action) => {
                state.loading.create = false;
                state.errors.create = action.payload?.message || 'Failed to create coupon';
            })

            .addCase(updateCouponAsync.pending, (state) => {
                state.loading.update = true;
                state.errors.update = null;
            })
            .addCase(updateCouponAsync.fulfilled, (state) => {
                state.loading.update = false;
            })
            .addCase(updateCouponAsync.rejected, (state, action) => {
                state.loading.update = false;
                state.errors.update = action.payload?.message || 'Failed to update coupon';
            })

            .addCase(deleteCouponAsync.pending, (state) => {
                state.loading.delete = true;
                state.errors.delete = null;
            })
            .addCase(deleteCouponAsync.fulfilled, (state) => {
                state.loading.delete = false;
            })
            .addCase(deleteCouponAsync.rejected, (state, action) => {
                state.loading.delete = false;
                state.errors.delete = action.payload?.message || 'Failed to delete coupon';
            })

            .addCase(getAllCouponsAsync.pending, (state) => {
                state.loading.getAll = true;
                state.errors.getAll = null;
            })
            .addCase(getAllCouponsAsync.fulfilled, (state, action) => {
                state.loading.getAll = false;
                state.adminCoupons = action.payload.data || [];
            })
            .addCase(getAllCouponsAsync.rejected, (state, action) => {
                state.loading.getAll = false;
                state.errors.getAll = action.payload?.message || 'Failed to get coupons';
            })

            .addCase(getCouponAsync.pending, (state) => {
                state.loading.getOne = true;
                state.errors.getOne = null;
            })
            .addCase(getCouponAsync.fulfilled, (state, action) => {
                state.loading.getOne = false;
                state.adminCouponDetails = action.payload.data;
            })
            .addCase(getCouponAsync.rejected, (state, action) => {
                state.loading.getOne = false;
                state.errors.getOne = action.payload?.message || 'Failed to get coupon details';
            })

        // General Coupon Operations
        builder
            .addCase(getCouponByCodeAsync.pending, (state) => {
                state.loading.getByCode = true;
                state.errors.getByCode = null;
            })
            .addCase(getCouponByCodeAsync.fulfilled, (state, action) => {
                state.loading.getByCode = false;
                state.couponByCode = action.payload.data;
            })
            .addCase(getCouponByCodeAsync.rejected, (state, action) => {
                state.loading.getByCode = false;
                state.errors.getByCode = action.payload?.message || 'Failed to get coupon by code';
            })

            .addCase(checkCouponCodeAsync.pending, (state) => {
                state.loading.checkCode = true;
                state.errors.checkCode = null;
            })
            .addCase(checkCouponCodeAsync.fulfilled, (state, action) => {
                state.loading.checkCode = false;
                state.couponCheck = {
                    isValid: action.payload.data,
                    checked: true
                };
            })
            .addCase(checkCouponCodeAsync.rejected, (state, action) => {
                state.loading.checkCode = false;
                state.errors.checkCode = action.payload?.message || 'Failed to validate coupon';
                state.couponCheck = {
                    isValid: false,
                    checked: true
                };
            })

        // User Coupon Operations
        builder
            .addCase(getUserCouponsAsync.pending, (state) => {
                state.loading.getUserAvailable = true;
                state.errors.getUserAvailable = null;
            })
            .addCase(getUserCouponsAsync.fulfilled, (state, action) => {
                state.loading.getUserAvailable = false;
                state.userAvailableCoupons = action.payload.data || [];
            })
            .addCase(getUserCouponsAsync.rejected, (state, action) => {
                state.loading.getUserAvailable = false;
                state.errors.getUserAvailable = action.payload?.message || 'Failed to get user coupons';
            })

            .addCase(useCouponAsync.pending, (state) => {
                state.loading.useCoupon = true;
                state.errors.useCoupon = null;
            })
            .addCase(useCouponAsync.fulfilled, (state) => {
                state.loading.useCoupon = false;
            })
            .addCase(useCouponAsync.rejected, (state, action) => {
                state.loading.useCoupon = false;
                state.errors.useCoupon = action.payload?.message || 'Failed to use coupon';
            })

            .addCase(getUserUsedCouponsAsync.pending, (state) => {
                state.loading.getUserUsed = true;
                state.errors.getUserUsed = null;
            })
            .addCase(getUserUsedCouponsAsync.fulfilled, (state, action) => {
                state.loading.getUserUsed = false;
                state.userUsedCoupons = action.payload.data;
            })
            .addCase(getUserUsedCouponsAsync.rejected, (state, action) => {
                state.loading.getUserUsed = false;
                state.errors.getUserUsed = action.payload?.message || 'Failed to get used coupons';
            });
    }
});

export const { resetCouponState, resetCouponErrors } = couponSlice.actions;
export default couponSlice.reducer;