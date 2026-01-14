import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import socket from '../../socket';

export const registerUser = createAsyncThunk('auth/register', async (payload, thunkAPI) => {
  try {
    const { data } = await api.post('/api/auth/register', payload);
    return data.user;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Register failed');
  }
});

export const loginUser = createAsyncThunk('auth/login', async (payload, thunkAPI) => {
  try {
    const { data } = await api.post('/api/auth/login', payload);
    return data.user;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const fetchMe = createAsyncThunk('auth/me', async (_, thunkAPI) => {
  try {
    const { data } = await api.get('/api/auth/me');
    return data.user;
  } catch (err) {
    return thunkAPI.rejectWithValue(null);
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await api.post('/api/auth/logout');
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload;
        socket.connect();
        socket.emit('join', action.payload.id);
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
        socket.connect();
        socket.emit('join', action.payload.id);
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        if (action.payload) {
          socket.connect();
          socket.emit('join', action.payload._id || action.payload.id);
        }
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        socket.disconnect();
      });
  },
});

export default authSlice.reducer;
