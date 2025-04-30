const CACHE_NAME = 'inbestia-dashboard-v1';
const RUNTIME_CACHE = 'runtime-cache';
const CRITICAL_CACHE = 'critical-cache';

// URLs que deben ser precargadas
const PRECACHE_URLS = [
  '/',
  '/offline.html',
  '/manifest.json',
  '/favicon.ico'
];

// Rutas críticas y sus recursos
const CRITICAL_ROUTES = {
  '/dashboard': [
    '/packs/js/components/Dashboard.js',
    '/packs/js/components/common/MetricCard.js',
    '/packs/js/components/common/Chart.js'
  ],
  '/health': [
    '/packs/js/components/SystemHealth.js',
    '/packs/js/components/common/StatusIndicator.js'
  ]
};

// Instalación del Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    Promise.all([
      // Cache principal
      caches.open(CACHE_NAME)
        .then(cache => cache.addAll(PRECACHE_URLS)),
      // Cache de rutas críticas
      caches.open(CRITICAL_CACHE)
        .then(cache => {
          const criticalResources = Object.values(CRITICAL_ROUTES).flat();
          return cache.addAll(criticalResources);
        })
    ]).then(() => self.skipWaiting())
  );
});

// Activación y limpieza de caches antiguos
self.addEventListener('activate', event => {
  const currentCaches = [CACHE_NAME, RUNTIME_CACHE, CRITICAL_CACHE];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return cacheNames.filter(cacheName => !currentCaches.includes(cacheName));
    }).then(cachesToDelete => {
      return Promise.all(cachesToDelete.map(cacheToDelete => {
        return caches.delete(cacheToDelete);
      }));
    }).then(() => self.clients.claim())
  );
});

// Estrategia de caché según el tipo de recurso
self.addEventListener('fetch', event => {
  // Solo manejar peticiones GET
  if (event.request.method !== 'GET') return;

  // Ignorar peticiones a la API
  if (event.request.url.includes('/api/')) return;

  const url = new URL(event.request.url);
  const isCriticalRoute = Object.keys(CRITICAL_ROUTES).some(route => 
    url.pathname === route || url.pathname.startsWith(route + '/')
  );

  if (isCriticalRoute) {
    // Para rutas críticas: Cache First, luego red
    event.respondWith(
      caches.match(event.request)
        .then(response => {
          if (response) {
            // Actualizar cache en segundo plano
            fetch(event.request)
              .then(networkResponse => {
                caches.open(CRITICAL_CACHE)
                  .then(cache => cache.put(event.request, networkResponse));
              });
            return response;
          }
          return fetch(event.request)
            .then(networkResponse => {
              const responseToCache = networkResponse.clone();
              caches.open(CRITICAL_CACHE)
                .then(cache => cache.put(event.request, responseToCache));
              return networkResponse;
            });
        })
    );
  } else {
    // Para otras rutas: Network First con fallback a cache
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.status === 200) {
            const responseToCache = response.clone();
            caches.open(RUNTIME_CACHE)
              .then(cache => cache.put(event.request, responseToCache));
          }
          return response;
        })
        .catch(() => {
          return caches.match(event.request)
            .then(response => {
              if (response) {
                return response;
              }
              if (event.request.mode === 'navigate') {
                return caches.match('/offline.html');
              }
              return new Response('', {
                status: 408,
                statusText: 'Request timed out.'
              });
            });
        })
    );
  }
});

// Precarga de recursos críticos
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'PRECACHE_ROUTE') {
    const { route } = event.data;
    if (CRITICAL_ROUTES[route]) {
      event.waitUntil(
        caches.open(CRITICAL_CACHE)
          .then(cache => cache.addAll(CRITICAL_ROUTES[route]))
      );
    }
  }
});

// Sincronización en segundo plano
self.addEventListener('sync', event => {
  if (event.tag === 'sync-data') {
    event.waitUntil(
      // Implementar lógica de sincronización
      Promise.resolve()
    );
  }
});

// Manejo de notificaciones push
self.addEventListener('push', event => {
  const options = {
    body: event.data.text(),
    icon: '/icon-192x192.png',
    badge: '/badge-72x72.png'
  };

  event.waitUntil(
    self.registration.showNotification('inBestia Dashboard', options)
  );
}); 