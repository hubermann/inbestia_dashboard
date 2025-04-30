const SENTRY_CONFIG = {
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  release: process.env.RELEASE_VERSION,
  
  // Performance Monitoring
  tracesSampleRate: 1.0,
  tracePropagationTargets: ["localhost", /^https:\/\/yourdomain\.com/],
  
  // Session Replay
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,

  // Attachments
  attachStacktrace: true,
  
  // Breadcrumbs
  maxBreadcrumbs: 50,
  
  // Error Handling
  beforeSend(event) {
    // Don't send errors from development
    if (process.env.NODE_ENV === 'development') {
      return null;
    }

    // Filter out specific errors
    if (event.exception) {
      const exceptionValue = event.exception.values[0].value;
      
      // Ignore specific errors
      if (
        exceptionValue.includes('ResizeObserver loop') ||
        exceptionValue.includes('Script error')
      ) {
        return null;
      }
    }

    return event;
  },

  // Performance Hooks
  integrations: [
    {
      name: 'performance-monitoring',
      setup(client) {
        // Monitor route changes
        if (typeof window !== 'undefined') {
          let lastNavigationStart = performance.now();

          window.addEventListener('popstate', () => {
            const navigationTime = performance.now() - lastNavigationStart;
            client.captureMessage('Navigation completed', {
              level: 'info',
              extra: { navigationTime }
            });
            lastNavigationStart = performance.now();
          });
        }
      }
    }
  ]
};

export default SENTRY_CONFIG; 