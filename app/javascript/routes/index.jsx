import React from 'react';
import { Navigate } from 'react-router-dom';
import {
  DashboardOutlined,
  LineChartOutlined,
  ApiOutlined,
  SettingOutlined,
  BarChartOutlined,
  MonitorOutlined,
  AreaChartOutlined
} from '@ant-design/icons';
import { lazyLoad, withChunkError } from '../utils/lazyLoad';

// Componentes principales con prefetch
const Dashboard = withChunkError(lazyLoad(() => import('../components/Dashboard'), { prefetch: true }));
const SystemHealth = withChunkError(lazyLoad(() => import('../components/SystemHealth'), { prefetch: true }));

// Componentes secundarios sin prefetch inmediato
const Analytics = withChunkError(lazyLoad(() => import('../components/Analytics')));
const DataQuality = withChunkError(lazyLoad(() => import('../components/DataQuality')));
const Financial = withChunkError(lazyLoad(() => import('../components/Financial')));
const Monitoring = withChunkError(lazyLoad(() => import('../components/Monitoring')));
const Settings = withChunkError(lazyLoad(() => import('../components/Settings')));
const PerformanceMonitor = withChunkError(lazyLoad(() => import('../components/PerformanceMonitor')));

// Utilizar Dashboard como componente de fallback para rutas sin implementar
const NotImplemented = () => <Dashboard />;

// Prefetch de rutas secundarias cuando el usuario está inactivo
if ('requestIdleCallback' in window) {
  window.requestIdleCallback(() => {
    import('../components/Dashboard');
    import('../components/Analytics');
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
    path: '/system',
    element: SystemHealth ? <SystemHealth /> : <NotImplemented />,
    meta: {
      title: 'Estado del Sistema',
      icon: <ApiOutlined />,
      requiresAuth: true,
      priority: 'high',
    },
  },
  {
    path: '/data-quality',
    element: DataQuality ? <DataQuality /> : <NotImplemented />,
    meta: {
      title: 'Calidad de Datos',
      icon: <BarChartOutlined />,
      requiresAuth: true,
      priority: 'medium',
    },
  },
  {
    path: '/monitoring',
    element: Monitoring ? <Monitoring /> : <NotImplemented />,
    meta: {
      title: 'Monitoreo',
      icon: <MonitorOutlined />,
      requiresAuth: true,
      priority: 'medium',
    },
  },
  {
    path: '/financial',
    element: Financial ? <Financial /> : <NotImplemented />,
    meta: {
      title: 'Análisis Financiero',
      icon: <LineChartOutlined />,
      requiresAuth: true,
      priority: 'medium',
    },
  },
  {
    path: '/analytics',
    element: Analytics ? <Analytics /> : <NotImplemented />,
    meta: {
      title: 'Analytics',
      icon: <AreaChartOutlined />,
      requiresAuth: true,
      priority: 'medium',
    },
  },
  {
    path: '/settings',
    element: Settings ? <Settings /> : <NotImplemented />,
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