import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Definir el servicio de API para métricas
export const metricsApi = createApi({
  reducerPath: 'metricsApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api/v1/' }),
  endpoints: (builder) => ({
    getSystemMetrics: builder.query({
      query: () => `system_metrics`,
      transformResponse: (response) => {
        // Transformar los datos para el formato esperado
        return [
          { name: 'Proveedores Activos', value: response.providers?.filter(p => p.available).length || 0, unit: '', description: 'Número de proveedores disponibles' },
          { name: 'CPU Usage', value: response.system_metrics?.cpu_usage || 0, unit: '%', description: 'Uso de CPU del sistema' },
          { name: 'Memory Usage', value: response.system_metrics?.memory_usage || 0, unit: '%', description: 'Uso de memoria del sistema' },
          { name: 'Cache Hit Ratio', value: response.system_metrics?.cache_hit_ratio || 0, unit: '%', description: 'Ratio de aciertos en caché' },
        ];
      },
    }),
    getProviderStatus: builder.query({
      query: () => `provider_status`,
      transformResponse: (response) => {
        // Transformar los datos para el formato esperado
        return response?.map(provider => ({
          id: provider.id || provider.name.toLowerCase().replace(/\s+/g, '_'),
          name: provider.name,
          status: provider.available ? 'active' : 'inactive',
          uptime: provider.uptime || 0,
          latency: provider.response_time_ms || 0,
          successRate: provider.success_rate || 0,
          requests: provider.rate_limit_used || 0,
          limit: provider.rate_limit_max || 500
        })) || [];
      },
    }),
  }),
});

// Exportar los hooks generados automáticamente
export const { useGetSystemMetricsQuery, useGetProviderStatusQuery } = metricsApi;