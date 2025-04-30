// Métricas de rendimiento web vitales
export const webVitals = {
  getFCP() {
    return new Promise((resolve) => {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const firstContentfulPaint = entries[0];
        observer.disconnect();
        resolve(firstContentfulPaint?.startTime || 0);
      });
      
      observer.observe({ entryTypes: ['paint'] });
    });
  },

  getLCP() {
    return new Promise((resolve) => {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const largestContentfulPaint = entries[entries.length - 1];
        observer.disconnect();
        resolve(largestContentfulPaint?.startTime || 0);
      });
      
      observer.observe({ entryTypes: ['largest-contentful-paint'] });
    });
  },

  getFID() {
    return new Promise((resolve) => {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const firstInputDelay = entries[0];
        observer.disconnect();
        resolve(firstInputDelay?.processingStart - firstInputDelay?.startTime || 0);
      });
      
      observer.observe({ entryTypes: ['first-input'] });
    });
  },

  getCLS() {
    return new Promise((resolve) => {
      let clsValue = 0;
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        }
      });
      
      observer.observe({ entryTypes: ['layout-shift'] });

      // Resolver después de 5 segundos o cuando el usuario abandone la página
      setTimeout(() => {
        observer.disconnect();
        resolve(clsValue);
      }, 5000);
    });
  },
};

// Monitoreo de recursos
export const resourceMonitor = {
  getResourceTiming() {
    const resources = performance.getEntriesByType('resource');
    return resources.map(resource => ({
      name: resource.name,
      type: resource.initiatorType,
      duration: resource.duration,
      size: resource.transferSize,
      startTime: resource.startTime,
    }));
  },

  getLargeResources(threshold = 100000) { // 100KB por defecto
    return this.getResourceTiming().filter(resource => resource.size > threshold);
  },

  getSlowResources(threshold = 1000) { // 1 segundo por defecto
    return this.getResourceTiming().filter(resource => resource.duration > threshold);
  },
};

// Monitoreo de errores
export const errorMonitor = {
  errors: [],
  
  init() {
    window.addEventListener('error', (event) => {
      this.errors.push({
        message: event.message,
        source: event.filename,
        line: event.lineno,
        column: event.colno,
        timestamp: new Date().toISOString(),
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.errors.push({
        message: event.reason,
        type: 'unhandledrejection',
        timestamp: new Date().toISOString(),
      });
    });
  },

  getErrors() {
    return this.errors;
  },

  clearErrors() {
    this.errors = [];
  },
};

// Monitoreo de navegación
export const navigationMonitor = {
  metrics: [],

  init() {
    if ('navigation' in performance) {
      const navigation = performance.getEntriesByType('navigation')[0];
      this.metrics.push({
        type: 'navigation',
        dnsTime: navigation.domainLookupEnd - navigation.domainLookupStart,
        tcpTime: navigation.connectEnd - navigation.connectStart,
        responseTime: navigation.responseEnd - navigation.responseStart,
        domTime: navigation.domComplete - navigation.domInteractive,
        loadTime: navigation.loadEventEnd - navigation.loadEventStart,
        totalTime: navigation.loadEventEnd,
      });
    }
  },

  getMetrics() {
    return this.metrics;
  },
}; 