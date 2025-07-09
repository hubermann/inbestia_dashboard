#!/bin/bash

# =============================================================================
# inBestia Dashboard - Quick Restart Script
# =============================================================================
# Script rápido para reiniciar el servidor sin limpieza completa
# =============================================================================

echo "🚀 Quick Restart - inBestia Dashboard"

# Detener servidor Rails
echo "Deteniendo servidor Rails..."
pkill -f "rails server" || true
rm -f tmp/pids/server.pid

# Limpiar cache básico
echo "Limpiando cache..."
rm -rf tmp/cache/*

# Recompilar assets rápidamente
echo "Recompilando assets..."
npm run build

# Iniciar servidor
echo "Iniciando servidor..."
bin/rails server -p 3000 -b 0.0.0.0 &

# Esperar un momento
sleep 3

echo "✅ Servidor iniciado en http://localhost:3000"
echo "📋 Asset Analysis: http://localhost:3000/asset_analysis" 