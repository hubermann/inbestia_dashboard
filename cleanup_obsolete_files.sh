#!/bin/bash
# Script para eliminar archivos y directorios obsoletos del dashboard de inBestia

echo "Eliminando archivos obsoletos..."

# Archivos explícitamente obsoletos
rm -f app/javascript/provider_card_mounter.js
rm -f app/javascript/asset_analysis_mounter.js

# Archivos de routing del SPA anterior
rm -f app/javascript/routes/index.jsx
rm -f app/javascript/routes.js

# Componentes React del SPA que ahora son independientes
rm -f app/javascript/components/App.jsx
rm -f app/javascript/components/MainLayout.jsx
rm -f app/javascript/components/Dashboard.jsx
rm -f app/javascript/components/ErrorBoundary.jsx
rm -f app/javascript/components/PerformanceMonitor.jsx
rm -f app/javascript/components/ThemeExample.jsx

# Archivos de utilidad del SPA
rm -f app/javascript/service-worker.js

# Eliminar directorios de componentes antiguos
rm -rf app/javascript/components/Layout
rm -rf app/javascript/components/Dashboard
rm -rf app/javascript/components/AssetAnalysis
rm -rf app/javascript/components/AssetComparison
rm -rf app/javascript/components/DataQuality
rm -rf app/javascript/components/ErrorBoundary
rm -rf app/javascript/components/Financial
rm -rf app/javascript/components/HistoricalData
rm -rf app/javascript/components/Monitoring
rm -rf app/javascript/components/PerformanceMonitor
rm -rf app/javascript/components/Settings
rm -rf app/javascript/components/SystemHealth
rm -rf app/javascript/components/SystemMonitoring
rm -rf app/javascript/components/TechnicalIndicators
rm -rf app/javascript/components/Analytics

# Limpiar assets build de desarrollo para forzar regeneración
echo "Limpiando assets built para regenerarlos..."
rm -rf app/assets/builds/chunks/*
rm -f app/assets/builds/chunk-*.js
rm -f app/assets/builds/chunk-*.js.map

echo "Archivos obsoletos eliminados. Recuerda ejecutar 'yarn clean && yarn build:dev' para regenerar los assets necesarios."
