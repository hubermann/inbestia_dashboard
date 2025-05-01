import React, { Suspense, useState, useEffect } from 'react';
import { Spin, ConfigProvider, Button, Drawer, theme } from 'antd';
import { Provider } from 'react-redux';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { store } from '../store';
import MainLayout from './Layout/MainLayout';
import { lightTheme, darkTheme } from '../theme';
import { routes } from '../routes';
import ErrorBoundary from './ErrorBoundary';
import PerformanceMonitor from './PerformanceMonitor';
import { LineChartOutlined } from '@ant-design/icons';
import { preloadCriticalRoutes, preloadRouteResources, isCriticalRoute } from '../utils/criticalRoutes';
import ThemeExample from './ThemeExample';

const LoadingFallback = () => (
  <div style={{ 
    height: '100%', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center',
    padding: '48px' 
  }}>
    <Spin size="large" tip="Cargando..." />
  </div>
);

const RouteChangeHandler = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Precargar recursos de la ruta actual si es crítica
    if (isCriticalRoute(location.pathname)) {
      preloadRouteResources(location.pathname);
    }

    // Registrar métricas de navegación
    const navigationStart = performance.now();
    
    const cleanup = () => {
      const navigationEnd = performance.now();
      const navigationTime = navigationEnd - navigationStart;

      // Registrar métricas de navegación
      if (window.performanceMonitor) {
        window.performanceMonitor.logComponentLoad({
          type: 'navigation',
          path: location.pathname,
          loadTime: navigationTime,
          timestamp: new Date().toISOString()
        });
      }
    };

    return cleanup;
  }, [location.pathname]);

  return null;
};

const AppContent = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme ? savedTheme === 'dark' : false;
  });
  const [showPerformance, setShowPerformance] = useState(false);
  const location = useLocation();

  // Precargar rutas críticas al montar la aplicación
  useEffect(() => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => {
        preloadCriticalRoutes();
      });
    } else {
      // Fallback para navegadores que no soportan requestIdleCallback
      setTimeout(preloadCriticalRoutes, 1000);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const handleThemeChange = (checked) => {
    setIsDarkMode(checked);
  };

  const togglePerformance = () => {
    setShowPerformance(!showPerformance);
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 6,
        },
      }}
    >
      <ErrorBoundary>
        <MainLayout isDarkMode={isDarkMode} onThemeChange={handleThemeChange}>
          <RouteChangeHandler />
          <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000 }}>
            <ThemeExample isDarkMode={isDarkMode} onThemeChange={handleThemeChange} />
            <Button
              type="primary"
              icon={<LineChartOutlined />}
              onClick={togglePerformance}
            />
          </div>
          <Suspense fallback={<LoadingFallback />}>
            <Routes location={location}>
              {routes.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={
                    <ErrorBoundary>
                      {route.element}
                    </ErrorBoundary>
                  }
                />
              ))}
            </Routes>
          </Suspense>
          <Drawer
            title="Performance Monitor"
            placement="right"
            width={720}
            onClose={togglePerformance}
            open={showPerformance}
          >
            <PerformanceMonitor />
          </Drawer>
        </MainLayout>
      </ErrorBoundary>
    </ConfigProvider>
  );
};

const App = () => {
  return (
    <Provider store={store}>
      <Router>
        <AppContent />
      </Router>
    </Provider>
  );
};

export default App; 