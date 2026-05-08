import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";


// Add to Favorites
export const addToFavorites = createAsyncThunk('favorite/add', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/favorite/AddFavorite`, body, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        return rejectWithValue(err.response);
    }
});
// Remove from Favorites
export const removeFromFavorites = createAsyncThunk('favorite/remove', async ({ id, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/favorite/removeFavorite/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return data;
    } catch (err) {
        return rejectWithValue(err.response);
    }
});
// Get User Favorites
export const GetUserFavorites = createAsyncThunk(
    'favorite/getUserFavorites', // Unique action type
    async ({ token, params }, { rejectWithValue, dispatch }) => {
        try {
            const { data } = await axios.get(`${apiUrl}/favorite/getMyFavorites/`, {
                headers: {
                    Authorization: `Bearer ${token}`,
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

const favoriteSlice = createSlice({
    name: 'favorite',
    initialState: {
        userFavorites: [],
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
            // Existing addToFavorites handlers
            .addCase(addToFavorites.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(addToFavorites.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;

                // Add to favorites immediately
                if (!state.userFavorites.some(fav => fav.id === action.meta.arg.body.productId)) {
                    state.userFavorites.push({
                        productId: action.meta.arg.body.productId,
                        // Add minimal product data if available
                        ...action.meta.arg.productData
                    });
                }
            })
            .addCase(addToFavorites.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // Remove from Favorites
            .addCase(removeFromFavorites.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(removeFromFavorites.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
                // Remove item from userFavorites using ID from meta argument
                const favoriteId = action.meta.arg.id;
                state.userFavorites = state.userFavorites.filter(
                    (fav) => fav.productId !== favoriteId
                );
            })
            .addCase(removeFromFavorites.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // Get User Favorites
            .addCase(GetUserFavorites.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(GetUserFavorites.fulfilled, (state, action) => {
                state.isLoading = false;
                state.userFavorites = action.payload.data.items;
                state.paginationData = {
                    pageNumber: action.payload.data.pageNumber,
                    pageSize: action.payload.data.pageSize,
                    totalCount: action.payload.data.totalCount
                };
                state.message = action.payload.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(GetUserFavorites.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            });
    },
});

export default favoriteSlice.reducer;