import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const submitBid = createAsyncThunk('bids/create', async ({ gigId, message, price }, thunkAPI) => {
  try {
    const { data } = await api.post('/api/bids', { gigId, message, price });
    return data.bid;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Submit failed');
  }
});

export const fetchBids = createAsyncThunk('bids/list', async (gigId, thunkAPI) => {
  try {
    const { data } = await api.get(`/api/bids/${gigId}`);
    return data.bids;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Fetch bids failed');
  }
});

export const hireBid = createAsyncThunk('bids/hire', async (bidId, thunkAPI) => {
  try {
    const { data } = await api.patch(`/api/bids/${bidId}/hire`);
    return { bidId: data.bidId, gigId: data.gigId };
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Hire failed');
  }
});

const bidSlice = createSlice({
  name: 'bids',
  initialState: {
    items: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(submitBid.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(fetchBids.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(hireBid.fulfilled, (state, action) => {
        const { bidId } = action.payload;
        state.items = state.items.map((bid) =>
          bid._id === bidId ? { ...bid, status: 'hired' } : { ...bid, status: 'rejected' }
        );
      });
  },
});

export default bidSlice.reducer;
