#!/bin/bash

# Script para compilar los assets del dashboard
echo "Compilando assets para inBestia Dashboard..."

cd /Users/gabrielhubermann/Development/inbestia_dashboard

# Limpiar assets anteriores
echo "Limpiando assets anteriores..."
yarn clean

# Compilar assets en modo desarrollo
echo "Compilando JavaScript..."
yarn build:dev

# Compilar CSS
echo "Compilar CSS..."
yarn build:css

echo "¡Assets compilados exitosamente!"
echo ""
echo "Cambios implementados:"
echo "✅ Agregada tarjeta RSI con indicador visual"
echo "✅ Integración con API real de inBestia para indicadores"
echo "✅ Fallback a datos simulados si la API no está disponible"
echo "✅ Interpretación automática del RSI (sobrecompra/sobreventa)"
echo ""
echo "Para probar:"
echo "1. Inicia el servidor: docker-compose up -d"
echo "2. Visita: http://localhost:3000/asset_analysis"
echo "3. Busca cualquier símbolo (ej: YPF, AAPL, MSFT)"
echo "4. Verás la tarjeta del RSI debajo del análisis principal"
