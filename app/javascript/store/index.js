import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { metricsApi } from './services/metrics';

export const store = configureStore({
  reducer: {
    [metricsApi.reducerPath]: metricsApi.reducer,
  },
  middleware: (getDefault) => 
    getDefault().concat(metricsApi.middleware),
});

setupListeners(store.dispatch); 