import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { apiUrl } from "../../utils/constants";

export const registerAsync = createAsyncThunk('auth/register', async ({ body }, { rejectWithValue }) => {
    try {
        const formData = new FormData();
        Object.entries(body).forEach(([key, value]) => {
            formData.append(key, value);
        });

        const { data } = await axios.post(`${apiUrl}/Account/register`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        return data;
    } catch (error) {
        return rejectWithValue(error.response?.data || 'Something went wrong');
    }
});

export const loginAsync = createAsyncThunk('auth/login', async ({ body }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/Account/login`, body, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return data;
    }
    catch (error) {
        return rejectWithValue(error.response.data);
    }
});

export const forgetPassAsync = createAsyncThunk('auth/forget-password', async ({ body }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/Account/forget-password?email=${body.email}`);
        return data;
    } catch (error) {
        return rejectWithValue(error.response?.data);
    }
});

export const resetPassAsync = createAsyncThunk('auth/reset-password', async ({ body }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/Account/reset-password`, body, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return data;
    }
    catch (error) {
        return rejectWithValue(error.response.data);
    }
});

export const verifyOTPAsync = createAsyncThunk('auth/verify-otp', async ({ body }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/Account/verify-otp`, body, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return data;
    }
    catch (error) {
        return rejectWithValue(error.response.data);
    }
});

export const changePassAsync = createAsyncThunk('auth/change-password', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.post(`${apiUrl}/Account/change-password`, body, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        localStorage.removeItem("electronToken")
        localStorage.removeItem("electronRole")
        return data;
    }
    catch (error) {
        return rejectWithValue(error.response.data);
    }
});

export const updateUserInfoAsync = createAsyncThunk('auth/update-user-info', async ({ body, token }, { rejectWithValue }) => {
    try {
        const { data } = await axios.put(`${apiUrl}/Account/update-user-info`, body, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        return data;
    }
    catch (error) {
        return rejectWithValue(error.response.data);
    }
});

export const getUserInfoAsync = createAsyncThunk('auth/get-user-info', async ({ token }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/Account/get-user-info`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        return data;
    }
    catch (error) {
        if (error.response?.status === 401) {
            dispatch(logout());
        }
        return rejectWithValue(error.response.data);
    }
});

export const getAllUsersAsync = createAsyncThunk('auth/get-all-users-info', async ({ token, params }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/AdminAccount/GetAllUsers`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            params
        });
        return data;
    }
    catch (error) {
        if (error.response?.status === 401) {
            dispatch(logout());
        }
        return rejectWithValue(error.response.data);
    }
});

export const getUserByIdAsync = createAsyncThunk('auth/get-user-by-id', async ({ token, id }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.get(`${apiUrl}/AdminAccount/getUserById/${id}`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        return data;
    }
    catch (error) {
        if (error.response?.status === 401) {
            dispatch(logout());
        }
        return rejectWithValue(error.response.data);
    }
});

export const deleteUserByIdAsync = createAsyncThunk('auth/delete-user', async ({ token, id }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.delete(`${apiUrl}/AdminAccount/deleteUser/${id}`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
        });
        return data;
    }
    catch (error) {
        if (error.response?.status === 401) {
            dispatch(logout());
        }
        return rejectWithValue(error.response.data);
    }
});

export const updateUserRoleAsync = createAsyncThunk('auth/update-user-role', async ({ token, params }, { rejectWithValue, dispatch }) => {
    try {
        const { data } = await axios.put(`${apiUrl}/AdminAccount/ChangeUserRole`, null, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            params
        });
        return data;
    }
    catch (error) {
        if (error.response?.status === 401) {
            dispatch(logout());
        }
        return rejectWithValue(error.response.data);
    }
});

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: null,
        isLoading: false,
        token: localStorage.getItem("electronToken") || null,
        role: localStorage.getItem("electronRole") || null,
        error: null,
        message: null,
        statusCode: null,
        status: null,
        isAuthenticated: localStorage.getItem("electronToken") ? true : false,
        users: [],
        paginationData: {
            currentPage: 1,
            pageSize: 10,
            totalCount: 0
        },
        selectedUser: null
    },
    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.role = null;
            state.isLoading = false;
            state.error = null;
            state.isAuthenticated = false;
            localStorage.removeItem("electronToken")
            localStorage.removeItem("electronRole")
        }
    },
    extraReducers: (builder) => {
        builder
            // register
            .addCase(registerAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(registerAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload?.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(registerAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.message = action.payload?.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                state.statusCode = action.payload.statusCode || 500;
            })
            // Login
            .addCase(loginAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(loginAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.token = action.payload?.data.token;
                localStorage.setItem('electronToken', action?.payload?.data.token);
                localStorage.setItem('electronRole', action?.payload?.data.role);
                state.role = action.payload.data.role;
                state.message = action.payload?.message;
                state.user = action.payload.data
                state.statusCode = action.payload.statusCode;
                state.isAuthenticated = true;
            })
            .addCase(loginAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.message = action.payload?.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                state.statusCode = action.payload.statusCode || 500;
            })
            // Forget Password
            .addCase(forgetPassAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(forgetPassAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload?.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(forgetPassAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.message = action.payload?.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                state.statusCode = action.payload.statusCode || 500;
            })
            // Reset Password
            .addCase(resetPassAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(resetPassAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload?.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(resetPassAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.message = action.payload?.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                state.statusCode = action.payload.statusCode || 500;
            })
            // Verify OTP
            .addCase(verifyOTPAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(verifyOTPAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload?.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(verifyOTPAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.message = action.payload?.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                state.statusCode = action.payload.statusCode || 500;
            })
            // Change Password
            .addCase(changePassAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(changePassAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.message = action.payload?.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(changePassAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.message = action.payload?.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                state.statusCode = action.payload.statusCode || 500;
            })
            // Update User Info
            .addCase(updateUserInfoAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(updateUserInfoAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload.user;
                state.message = action.payload?.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(updateUserInfoAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.message = action.payload?.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                state.statusCode = action.payload.statusCode || 500;
            })
            // Get User Info
            .addCase(getUserInfoAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getUserInfoAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload.data;
                state.message = action.payload?.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(getUserInfoAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.message = action.payload?.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                state.statusCode = action.payload.statusCode || 500;
            }) // Get All Users
            .addCase(getAllUsersAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getAllUsersAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.users = action.payload.data.items;
                state.paginationData = {
                    currentPage: action.payload.data.pageNumber,
                    pageSize: action.payload.data.pageSize,
                    totalCount: action.payload.data.totalCount
                };
                state.message = action.payload?.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(getAllUsersAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.message = action.payload?.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                state.statusCode = action.payload.statusCode || 500;
            })

            // Get User By ID
            .addCase(getUserByIdAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                state.selectedUser = null;
            })
            .addCase(getUserByIdAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.selectedUser = action.payload.data;
                state.message = action.payload?.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(getUserByIdAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.message = action.payload?.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                state.statusCode = action.payload.statusCode || 500;
            })

            // Delete User By ID
            .addCase(deleteUserByIdAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(deleteUserByIdAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                // Remove deleted user from users list
                state.users = state.users.filter(user => user.id !== action.meta.arg.id);
                // Update pagination total count
                state.paginationData.totalCount = state.paginationData.totalCount - 1;
                state.message = action.payload?.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(deleteUserByIdAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.message = action.payload?.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                state.statusCode = action.payload.statusCode || 500;
            })

            // Update User Role
            .addCase(updateUserRoleAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(updateUserRoleAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                const { userId, newRole } = action.meta.arg.params;

                // Update role in users list
                state.users = state.users.map(user =>
                    user.id === userId ? { ...user, userRole: newRole } : user
                );

                // Update selectedUser if currently selected
                if (state.selectedUser && state.selectedUser.id === userId) {
                    state.selectedUser.userRole = newRole;
                }

                state.message = action.payload?.message;
                state.statusCode = action.payload.statusCode;
            })
            .addCase(updateUserRoleAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                state.message = action.payload?.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
                state.statusCode = action.payload.statusCode || 500;
            })

            .addMatcher(
                (action) => action.type.endsWith('/rejected') && action.payload?.statusCode === 401,
                (state) => {
                    state.user = null;
                    state.token = null;
                    state.role = null;
                    state.isAuthenticated = false;
                    localStorage.removeItem("electronToken");
                    localStorage.removeItem("electronRole");
                }
            )
    }
})


export const { logout } = authSlice.actions;
export default authSlice.reducer