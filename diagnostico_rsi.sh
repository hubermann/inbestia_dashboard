#!/bin/bash

echo "🔍 Diagnóstico completo del problema RSI"
echo "========================================"

cd /Users/gabrielhubermann/Development/inbestia_dashboard

echo ""
echo "1️⃣ Compilando assets con debug..."
chmod +x compile_debug.sh
./compile_debug.sh

echo ""
echo "2️⃣ Verificando que el servidor esté funcionando..."

if curl -s http://localhost:3000/health >/dev/null 2>&1; then
    echo "✅ Servidor responde en puerto 3000"
else
    echo "❌ Servidor no responde - ejecuta: docker-compose up -d"
    exit 1
fi

echo ""
echo "3️⃣ Probando endpoint de indicadores directamente..."

response=$(curl -s "http://localhost:3000/debug/test_indicators")
echo "Respuesta del test de indicadores:"
echo "$response" | jq . 2>/dev/null || echo "$response"

echo ""
echo "4️⃣ Probando el controlador de API..."

csrf_token=$(curl -s http://localhost:3000/asset_analysis | grep -o 'csrf-token" content="[^"]*"' | cut -d'"' -f4)

if [ -n "$csrf_token" ]; then
    echo "✅ CSRF Token obtenido: ${csrf_token:0:20}..."
    
    echo ""
    echo "Probando POST a /api/v1/indicators..."
    
    response=$(curl -s -X POST \
        -H "Content-Type: application/json" \
        -H "X-CSRF-Token: $csrf_token" \
        -d '{"symbol":"YPF","timeframe":"1h","indicators":["rsi"]}' \
        http://localhost:3000/api/v1/indicators)
    
    echo "Respuesta del API:"
    echo "$response" | jq . 2>/dev/null || echo "$response"
else
    echo "❌ No se pudo obtener CSRF Token"
fi

echo ""
echo "🚀 Pasos para debugging manual:"
echo "1. Visita: http://localhost:3000/asset_analysis"
echo "2. Abre DevTools → Console"
echo "3. Busca un símbolo (ej: YPF)"
echo "4. Revisa estos logs:"
echo "   - 'fetchIndicators called with symbol: XXX'"
echo "   - 'API response:'"
echo "   - 'renderRSICard called'"

echo ""
echo "🔧 Endpoints de debug disponibles:"
echo "- http://localhost:3000/debug/test_indicators"
echo "- http://localhost:3000/debug/test_analyze"
echo "- http://localhost:3000/debug/test_api"

echo ""
echo "📝 Si el problema persiste, revisa:"
echo "- Los logs de Rails: docker-compose logs -f rails"
echo "- La consola del navegador en /asset_analysis"
echo "- La respuesta del endpoint /api/v1/indicators"
