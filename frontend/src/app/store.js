import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import gigsReducer from '../features/gigs/gigSlice';
import bidsReducer from '../features/bids/bidSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    gigs: gigsReducer,
    bids: bidsReducer,
  },
});

export default store;
