import React from 'react';
import { Navigate } from 'react-router-dom';
import {
  DashboardOutlined,
  LineChartOutlined,
  HeartOutlined,
  SettingOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { lazyLoad, withChunkError } from '../utils/lazyLoad';

// Componentes principales con prefetch
const Dashboard = withChunkError(lazyLoad(() => import('../components/Dashboard'), { prefetch: true }));
const SystemHealth = withChunkError(lazyLoad(() => import('../components/SystemHealth'), { prefetch: true }));

// Componentes secundarios sin prefetch inmediato
const Analytics = withChunkError(lazyLoad(() => import('../components/Analytics')));
const Settings = withChunkError(lazyLoad(() => import('../components/Settings')));
const PerformanceMonitor = withChunkError(lazyLoad(() => import('../components/PerformanceMonitor')));

// Prefetch de rutas secundarias cuando el usuario está inactivo
if ('requestIdleCallback' in window) {
  window.requestIdleCallback(() => {
    import('../components/Analytics');
    import('../components/Settings');
  });
}

export const routes = [
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
    meta: {
      title: 'Dashboard Principal',
      icon: <DashboardOutlined />,
      requiresAuth: true,
      priority: 'high',
    },
  },
  {
    path: '/health',
    element: <SystemHealth />,
    meta: {
      title: 'Salud del Sistema',
      icon: <HeartOutlined />,
      requiresAuth: true,
      priority: 'high',
    },
  },
  {
    path: '/analytics',
    element: <Analytics />,
    meta: {
      title: 'Análisis y Métricas',
      icon: <LineChartOutlined />,
      requiresAuth: true,
      priority: 'medium',
    },
  },
  {
    path: '/settings',
    element: <Settings />,
    meta: {
      title: 'Configuración',
      icon: <SettingOutlined />,
      requiresAuth: true,
      priority: 'low',
    },
  },
  {
    path: '/performance',
    element: <PerformanceMonitor />,
    meta: {
      title: 'Monitor de Rendimiento',
      icon: <BarChartOutlined />,
      requiresAuth: true,
      priority: 'medium',
    },
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
];

// Función auxiliar para obtener metadatos de la ruta actual
export const getRouteMetadata = (pathname) => {
  const route = routes.find((r) => r.path === pathname);
  return route?.meta || {};
};

// Función para obtener las rutas del menú (excluyendo redirecciones y rutas de error)
export const getMenuRoutes = () => {
  return routes.filter((route) => route.meta?.title);
};

// Prefetch de rutas basado en la interacción del usuario
export const prefetchRoute = (path) => {
  const route = routes.find(r => r.path === path);
  if (route?.element?.type?.preload) {
    route.element.type.preload();
  }
}; 