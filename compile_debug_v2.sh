#!/bin/bash

echo "🔧 Compilando assets con debug mejorado..."

cd /Users/gabrielhubermann/Development/inbestia_dashboard

# Limpiar assets anteriores
echo "Limpiando assets anteriores..."
yarn clean

# Compilar assets en modo desarrollo
echo "Compilando JavaScript con debug mejorado..."
yarn build:dev

echo ""
echo "✅ Assets compilados con debug mejorado!"
echo ""
echo "🔍 Cambios implementados:"
echo "- Debug detallado de estructura de datos"
echo "- Análisis de indicadores disponibles"
echo "- Verificación específica de RSI"
echo "- Manejo de diferentes formatos de datos RSI"
echo "- Mensajes informativos si no hay RSI"
echo ""
echo "🧪 Para probar:"
echo "1. Visita: http://localhost:3000/asset_analysis"
echo "2. Busca un símbolo (ej: MSFT como antes)"
echo "3. Revisa la sección 'Debug - Análisis de indicadores'"
echo "4. Verifica si aparece '¿Tiene RSI?: ✅ SÍ' o '❌ NO'"
echo ""
echo "🎯 Lo que deberías ver:"
echo "- Si '❌ NO': RSI no viene en la respuesta de la API"
echo "- Si '✅ SÍ': RSI está presente, verifica el formato de datos"
echo "- Una tarjeta explicativa del problema si RSI no está disponible"
