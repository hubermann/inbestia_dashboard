#!/bin/bash

echo "🔍 DEBUGGING ASSET ANALYSIS - http://localhost:3000/asset_analysis"
echo "=================================================================="
echo ""

# Verificar que el servidor esté corriendo
echo "1. 🌐 Verificando servidor Rails..."
if curl -s -m 3 "http://localhost:3000/debug" > /dev/null; then
    echo "   ✅ Servidor Rails funcionando"
else
    echo "   ❌ Servidor Rails NO responde"
    echo "   💡 Ejecuta: rails server"
    exit 1
fi

echo ""
echo "2. 🏗️  Verificando Asset Analysis controller..."
curl -s -m 3 "http://localhost:3000/debug/asset_analysis" | python3 -m json.tool || echo "Error en response"

echo ""
echo "3. 📱 Verificando archivos frontend..."
curl -s -m 3 "http://localhost:3000/debug/test_frontend" | python3 -m json.tool || echo "Error en response"

echo ""
echo "4. ⚙️  Verificando endpoint de indicadores..."
curl -s -m 3 "http://localhost:3000/debug/test_indicators?symbol=TEST&timeframe=1h" | python3 -m json.tool || echo "Error en response"

echo ""
echo "5. 🔌 Verificando conectividad API..."
curl -s -m 3 "http://localhost:3000/api/v1/debug/connectivity" | python3 -m json.tool || echo "Error en response"

echo ""
echo "6. 📊 Probando endpoint real de indicadores..."
curl -s -m 3 -X POST "http://localhost:3000/api/v1/indicators" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"symbol":"TEST","timeframe":"1h","indicators":["adx","rsi"]}' | python3 -m json.tool || echo "Error en response"

echo ""
echo "7. 🎯 Verificando ruta asset_analysis..."
curl -s -m 3 "http://localhost:3000/asset_analysis" | head -20 || echo "Error cargando página"

echo ""
echo "=================================================================="
echo "🚨 PASOS DE DEBUGGING:"
echo ""
echo "1. ¿El servidor Rails está corriendo?"
echo "   rails server"
echo ""
echo "2. ¿Los assets están compilados?"
echo "   rails assets:precompile"
echo "   O si usas webpack: bin/dev"
echo ""
echo "3. ¿Hay errores en el log?"
echo "   tail -f log/development.log"
echo ""
echo "4. ¿La consola del navegador muestra errores?"
echo "   F12 → Console tab"
echo ""
echo "5. ¿El JavaScript se está cargando?"
echo "   F12 → Network tab → buscar .js files"
echo ""
echo "6. Prueba directamente:"
echo "   http://localhost:3000/debug/asset_analysis"
