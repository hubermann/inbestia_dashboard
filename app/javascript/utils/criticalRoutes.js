// Definición de rutas críticas y sus recursos
export const CRITICAL_ROUTES = {
  // Ruta principal del dashboard
  '/dashboard': {
    priority: 1,
    resources: [
      '/packs/js/components/Dashboard.js',
      '/packs/js/components/common/MetricCard.js',
      '/packs/js/components/common/Chart.js'
    ],
    preload: true
  },
  // Ruta de salud del sistema
  '/health': {
    priority: 2,
    resources: [
      '/packs/js/components/SystemHealth.js',
      '/packs/js/components/common/StatusIndicator.js'
    ],
    preload: true
  },
  // Ruta de análisis
  '/analytics': {
    priority: 3,
    resources: [
      '/packs/js/components/Analytics.js',
      '/packs/js/components/common/Chart.js'
    ],
    preload: false
  }
};

// Función para obtener recursos críticos según la ruta actual
export const getCriticalResources = (path) => {
  const route = CRITICAL_ROUTES[path];
  if (!route) return [];
  return route.resources;
};

// Función para precargar recursos de una ruta
export const preloadRouteResources = (path) => {
  const resources = getCriticalResources(path);
  
  resources.forEach(resource => {
    // Precargar JavaScript
    if (resource.endsWith('.js')) {
      const link = document.createElement('link');
      link.rel = 'modulepreload';
      link.href = resource;
      document.head.appendChild(link);
    }
    // Precargar CSS
    else if (resource.endsWith('.css')) {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'style';
      link.href = resource;
      document.head.appendChild(link);
    }
  });
};

// Función para precargar todas las rutas críticas
export const preloadCriticalRoutes = () => {
  Object.entries(CRITICAL_ROUTES)
    .filter(([_, config]) => config.preload)
    .forEach(([path]) => {
      preloadRouteResources(path);
    });
};

// Función para determinar si una ruta es crítica
export const isCriticalRoute = (path) => {
  return path in CRITICAL_ROUTES;
}; 