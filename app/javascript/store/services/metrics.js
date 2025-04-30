import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const metricsApi = createApi({
  reducerPath: 'metricsApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api/v1/' }),
  endpoints: (builder) => ({
    getSystemMetrics: builder.query({
      query: () => 'system_metrics',
      providesTags: ['SystemMetrics'],
    }),
    getProviderStatus: builder.query({
      query: () => 'provider_status',
      providesTags: ['ProviderStatus'],
    }),
  }),
});

export const {
  useGetSystemMetricsQuery,
  useGetProviderStatusQuery,
} = metricsApi; 