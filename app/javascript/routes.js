import React, { lazy } from 'react';

// Importar los componentes con lazy loading
const Dashboard = lazy(() => import('./components/Dashboard'));
const AssetAnalysis = lazy(() => import('./components/AssetAnalysis'));
const TechnicalIndicators = lazy(() => import('./components/TechnicalIndicators'));

export const routes = [
  {
    path: '/',
    element: <Dashboard />,
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
  },
  {
    path: '/analysis',
    element: <AssetAnalysis />,
  },
  {
    path: '/analysis/:id',
    element: <AssetAnalysis />,
  },
  {
    path: '/technical-indicators',
    element: <TechnicalIndicators />,
  },
]; 