#!/bin/bash

echo "🔧 Compilando assets con debug para RSI..."

cd /Users/gabrielhubermann/Development/inbestia_dashboard

# Limpiar assets anteriores
echo "Limpiando assets anteriores..."
yarn clean

# Compilar assets en modo desarrollo
echo "Compilando JavaScript con debug..."
yarn build:dev

echo ""
echo "✅ Assets compilados con debug!"
echo ""
echo "🧪 Para probar:"
echo "1. docker-compose up -d"
echo "2. Visita: http://localhost:3000/asset_analysis"
echo "3. Abre DevTools → Console"
echo "4. Busca un símbolo (ej: YPF)"
echo "5. Revisa los logs en la consola"
echo ""
echo "🔍 Busca estos logs:"
echo "- 'fetchIndicators called with symbol: XXX'"
echo "- 'API response:'"
echo "- 'renderRSICard called'"
echo ""
echo "📊 Si ves 'Debug - Datos recibidos:' significa que los datos llegaron"
