import React, { lazy } from 'react';

// Configuración de retry con backoff exponencial
const retryWithBackoff = (fn, maxRetries = 3, baseDelay = 1000) =>
  new Promise((resolve, reject) => {
    const attempt = (retryCount) => {
      fn()
        .then((result) => {
          // Registrar métricas de carga exitosa
          const loadTime = performance.now() - startTime;
          logComponentLoadMetrics(fn.name, loadTime, true);
          resolve(result);
        })
        .catch((error) => {
          console.warn(`Attempt ${retryCount + 1} failed:`, error);
          
          if (retryCount === maxRetries - 1) {
            logComponentLoadMetrics(fn.name, performance.now() - startTime, false);
            reject(error);
            return;
          }

          const delay = Math.min(baseDelay * Math.pow(2, retryCount), 10000);
          setTimeout(() => attempt(retryCount + 1), delay);
        });
    };

    const startTime = performance.now();
    attempt(0);
  });

// Registro de métricas de carga de componentes
const logComponentLoadMetrics = (componentName, loadTime, success) => {
  const metric = {
    component: componentName,
    loadTime,
    success,
    timestamp: new Date().toISOString(),
  };
  
  // Almacenar métricas en localStorage para análisis
  const metrics = JSON.parse(localStorage.getItem('componentLoadMetrics') || '[]');
  metrics.push(metric);
  localStorage.setItem('componentLoadMetrics', JSON.stringify(metrics.slice(-100)));
  
  // Enviar a PerformanceMonitor si está disponible
  if (window.performanceMonitor) {
    window.performanceMonitor.logComponentLoad(metric);
  }
};

// Prefetch de componentes
const prefetchComponent = (componentImport) => {
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.as = 'script';
  link.href = componentImport.toString().match(/\/static\/js\/[^"]+/)?.[0];
  document.head.appendChild(link);
};

export const lazyLoad = (componentImport, options = {}) => {
  const Component = lazy(() => {
    if (options.prefetch) {
      prefetchComponent(componentImport);
    }
    return retryWithBackoff(() => componentImport);
  });

  return Component;
};

export const withChunkError = (Component) => {
  return class ChunkErrorBoundary extends React.Component {
    state = { 
      hasError: false,
      errorDetails: null,
      retryCount: 0
    };

    static getDerivedStateFromError(error) {
      return { 
        hasError: true,
        errorDetails: error.message
      };
    }

    componentDidCatch(error, errorInfo) {
      console.error('Error loading chunk:', error, errorInfo);
      
      // Registrar error en métricas
      logComponentLoadMetrics(
        Component.displayName || 'UnknownComponent',
        performance.now(),
        false
      );
    }

    handleRetry = () => {
      this.setState(state => ({
        hasError: false,
        retryCount: state.retryCount + 1
      }));
    };

    render() {
      if (this.state.hasError) {
        return (
          <div style={{ 
            padding: '20px', 
            textAlign: 'center',
            backgroundColor: '#fff1f0',
            border: '1px solid #ffa39e',
            borderRadius: '4px'
          }}>
            <h3>Error al cargar el componente</h3>
            <p style={{ color: '#666' }}>
              {this.state.errorDetails || 'Hubo un problema al cargar esta sección.'}
            </p>
            <div style={{ marginTop: '16px' }}>
              <button
                onClick={this.handleRetry}
                style={{
                  padding: '8px 16px',
                  marginRight: '8px',
                  cursor: 'pointer',
                  backgroundColor: '#1890ff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px'
                }}
              >
                Reintentar
              </button>
              <button
                onClick={() => window.location.reload()}
                style={{
                  padding: '8px 16px',
                  cursor: 'pointer',
                  backgroundColor: 'transparent',
                  border: '1px solid #1890ff',
                  color: '#1890ff',
                  borderRadius: '4px'
                }}
              >
                Recargar página
              </button>
            </div>
          </div>
        );
      }

      return <Component {...this.props} />;
    }
  };
}; 