import React from 'react';
import { Navigate } from 'react-router-dom';
import {
  DashboardOutlined,
  StockOutlined,
  CompareOutlined,
  HistoryOutlined,
  FundOutlined,
  MonitorOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { lazyLoad, withChunkError } from '../utils/lazyLoad';

// Componentes principales con prefetch
const Dashboard = withChunkError(lazyLoad(() => import('../components/Dashboard'), { prefetch: true }));
const AssetAnalysis = withChunkError(lazyLoad(() => import('../components/AssetAnalysis'), { prefetch: true }));

// Componentes secundarios sin prefetch inmediato
const AssetComparison = withChunkError(lazyLoad(() => import('../components/AssetComparison')));
const HistoricalData = withChunkError(lazyLoad(() => import('../components/HistoricalData')));
const TechnicalIndicators = withChunkError(lazyLoad(() => import('../components/TechnicalIndicators')));
const SystemMonitoring = withChunkError(lazyLoad(() => import('../components/SystemMonitoring')));
const Settings = withChunkError(lazyLoad(() => import('../components/Settings')));

// Utilizar Dashboard como componente de fallback para rutas sin implementar
const NotImplemented = () => <Dashboard />;

// Prefetch de rutas secundarias cuando el usuario está inactivo
if ('requestIdleCallback' in window) {
  window.requestIdleCallback(() => {
    import('../components/Dashboard');
    import('../components/AssetAnalysis');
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
      title: 'Inicio/Resumen',
      icon: <DashboardOutlined />,
      requiresAuth: true,
      priority: 'high',
    },
  },
  {
    path: '/analysis',
    element: AssetAnalysis ? <AssetAnalysis /> : <NotImplemented />,
    meta: {
      title: 'Análisis de Activos',
      icon: <StockOutlined />,
      requiresAuth: true,
      priority: 'high',
    },
  },
  {
    path: '/analysis/:id',
    element: AssetAnalysis ? <AssetAnalysis /> : <NotImplemented />,
    meta: {
      title: 'Análisis de Activos',
      icon: <StockOutlined />,
      requiresAuth: true,
      priority: 'high',
      hideInMenu: true,
    },
  },
  {
    path: '/compare',
    element: AssetComparison ? <AssetComparison /> : <NotImplemented />,
    meta: {
      title: 'Comparador de Activos',
      icon: <CompareOutlined />,
      requiresAuth: true,
      priority: 'medium',
    },
  },
  {
    path: '/historical',
    element: HistoricalData ? <HistoricalData /> : <NotImplemented />,
    meta: {
      title: 'Datos Históricos',
      icon: <HistoryOutlined />,
      requiresAuth: true,
      priority: 'medium',
    },
  },
  {
    path: '/technical_indicators',
    element: TechnicalIndicators ? <TechnicalIndicators /> : <NotImplemented />,
    meta: {
      title: 'Indicadores Técnicos',
      icon: <FundOutlined />,
      requiresAuth: true,
      priority: 'medium',
    },
  },
  {
    path: '/monitoring',
    element: SystemMonitoring ? <SystemMonitoring /> : <NotImplemented />,
    meta: {
      title: 'Monitoreo del Sistema',
      icon: <MonitorOutlined />,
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