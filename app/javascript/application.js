// Entry point for the build script in your package.json
import "@hotwired/turbo-rails"
import "./controllers"
import "./channels"

// Importar Chartkick y Chart.js
import Chartkick from "chartkick"
import Chart from "chart.js/auto"

// Registrar Chart.js como adaptador de Chartkick
Chartkick.use(Chart)

// Asegurarnos de que Chartkick esté disponible globalmente
window.Chartkick = Chartkick

import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import App from './components/App';
import 'antd/dist/reset.css';

document.addEventListener('DOMContentLoaded', () => {
  const root = createRoot(document.getElementById('root'));
  root.render(
    <Provider store={store}>
      <App />
    </Provider>
  );
});

// Registro del Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js', { scope: '/' })
      .then(registration => {
        console.log('Service Worker registrado con éxito:', registration.scope);
        
        // Suscribirse a actualizaciones
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // Notificar al usuario sobre la actualización
              if (window.confirm('Hay una nueva versión disponible. ¿Deseas actualizar?')) {
                window.location.reload();
              }
            }
          });
        });
      })
      .catch(error => {
        console.error('Error al registrar el Service Worker:', error);
      });
  });
}

// Configuración de métricas de rendimiento
window.performanceMonitor = {
  logComponentLoad: (metric) => {
    // Enviar métricas al servidor si está disponible
    if (navigator.onLine) {
      fetch('/api/metrics/component-load', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(metric),
      }).catch(console.error);
    }
  }
};
