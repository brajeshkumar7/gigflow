import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { hireBid } from '../bids/bidSlice';

export const fetchGigs = createAsyncThunk('gigs/fetchAll', async (q = '') => {
  const { data } = await api.get(`/api/gigs?q=${encodeURIComponent(q)}`);
  return data.gigs;
});

export const createGig = createAsyncThunk('gigs/create', async (payload, thunkAPI) => {
  try {
    const { data } = await api.post('/api/gigs', payload);
    return data.gig;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Create failed');
  }
});

export const fetchGigDetails = createAsyncThunk('gigs/fetchOne', async (id, thunkAPI) => {
  try {
    const { data } = await api.get(`/api/gigs/${id}`);
    return data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Fetch failed');
  }
});

export const fetchMyGigs = createAsyncThunk('gigs/fetchMine', async () => {
  const { data } = await api.get('/api/gigs/mine');
  return data.gigs;
});

const gigSlice = createSlice({
  name: 'gigs',
  initialState: {
    items: [],
    mine: [],
    selected: null,
    bids: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGigs.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(createGig.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        state.mine.unshift(action.payload);
      })
      .addCase(fetchGigDetails.fulfilled, (state, action) => {
        state.selected = action.payload.gig;
        state.bids = action.payload.bids || [];
      })
      .addCase(fetchMyGigs.fulfilled, (state, action) => {
        state.mine = action.payload;
      })
      .addCase(hireBid.fulfilled, (state, action) => {
        // Update gig status when a bid is hired
        if (state.selected && state.selected._id === action.payload.gigId) {
          state.selected = { ...state.selected, status: 'assigned' };
        }
        // Update in items list
        state.items = state.items.map((gig) =>
          gig._id === action.payload.gigId ? { ...gig, status: 'assigned' } : gig
        );
        // Update in mine list
        state.mine = state.mine.map((gig) =>
          gig._id === action.payload.gigId ? { ...gig, status: 'assigned' } : gig
        );
      });
  },
});

export const { updateGigStatus } = gigSlice.actions;

export default gigSlice.reducer;
