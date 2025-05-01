// Datos de muestra para cuando la API no esté disponible

export const mockSystemMetrics = [
  {
    name: 'Proveedores Activos',
    value: 2,
    unit: '',
    description: 'Número de proveedores disponibles',
    trend: 'stable',
    previousValue: 2
  },
  {
    name: 'CPU Usage',
    value: 45.3,
    unit: '%',
    description: 'Uso de CPU del sistema',
    trend: 'up',
    previousValue: 38.7
  },
  {
    name: 'Memory Usage',
    value: 62.8,
    unit: '%',
    description: 'Uso de memoria del sistema',
    trend: 'up',
    previousValue: 58.4
  },
  {
    name: 'Cache Hit Ratio',
    value: 82.5,
    unit: '%',
    description: 'Ratio de aciertos en caché',
    trend: 'down',
    previousValue: 85.2
  },
];

export const mockProviderStatus = [
  {
    id: '1',
    name: 'Alpha Vantage',
    status: 'active',
    uptime: 99.8,
    latency: 195,
    successRate: 98.5,
    requests: 432,
    limit: 500
  },
  {
    id: '2',
    name: 'Yahoo Finance',
    status: 'warning',
    uptime: 97.2,
    latency: 250,
    successRate: 92.3,
    requests: 225,
    limit: 500
  },
  {
    id: '3',
    name: 'Polygon.io',
    status: 'inactive',
    uptime: 0,
    latency: 0,
    successRate: 0,
    requests: 0,
    limit: 1000
  }
];