import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { apiUrl } from '../../utils/constants';

// Create Review
export const createReviewAsync = createAsyncThunk('review/create', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/Reviews/CreateReview`, body, {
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

// Update Review
export const updateReviewAsync = createAsyncThunk('review/update', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.put(`${apiUrl}/Reviews/UpdateReview`, body, {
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

// Delete Review
export const deleteReviewAsync = createAsyncThunk('review/delete', async ({ id, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/Reviews/DeleteReview/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return data;
    } catch (err) {
        return rejectWithValue(err.response.data);
    }
});

// Get All Reviews for a Product
export const getAllProductReviewsAsync = createAsyncThunk('review/get-all-product', async ({ productId }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/Reviews/GetAllProductReviews/${productId}`);
        return data;
    } catch (err) {
        return rejectWithValue(err.response.data);
    }
});

// Get Review by ID
export const getReviewByIdAsync = createAsyncThunk('review/get-by-id', async ({ id }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/Reviews/GetReviewById/${id}`);
        return data;
    } catch (err) {
        return rejectWithValue(err.response.data);
    }
});

// Get User Reviews
export const getUserReviewsAsync = createAsyncThunk('review/get-user-reviews', async ({ token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/Reviews/GetUserReviews`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return data;
    } catch (err) {
        return rejectWithValue(err.response.data);
    }
});

// Slice
const reviewSlice = createSlice({
    name: 'review',
    initialState: {
        reviews: [],
        userReviews: [],
        review: {},
        message: null,
        isLoading: false,
        error: null,
        statusCode: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(createReviewAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(createReviewAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.reviews.push(action.payload);
            })
            .addCase(createReviewAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            .addCase(updateReviewAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(updateReviewAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.reviews = state.reviews.map((r) =>
                    r.id === action.payload.id ? action.payload : r
                );
            })
            .addCase(updateReviewAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            .addCase(deleteReviewAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(deleteReviewAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.reviews = state.reviews.filter((r) => r.id !== action.meta.arg.id);
            })
            .addCase(deleteReviewAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            .addCase(getAllProductReviewsAsync.fulfilled, (state, action) => {
                state.reviews = action.payload;
            })
            .addCase(getReviewByIdAsync.fulfilled, (state, action) => {
                state.review = action.payload;
            })
            .addCase(getUserReviewsAsync.fulfilled, (state, action) => {
                state.userReviews = action.payload;
            });
    }
});

export default reviewSlice.reducer;
