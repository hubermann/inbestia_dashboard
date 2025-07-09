#!/bin/bash

echo "🔍 Probando fix de timeouts - MultiTemporalAnalysis"
echo ""

echo "1. ✅ Probando endpoint de debug..."
curl -s -m 3 "http://localhost:3000/api/v1/debug/connectivity" | head -200

echo ""
echo ""
echo "2. ✅ Probando fallback directo..."
curl -s -m 3 "http://localhost:3000/api/v1/debug/fallback?symbol=TEST&timeframe=1h&indicators[]=adx&indicators[]=rsi" | head -200

echo ""
echo ""
echo "3. ✅ Probando endpoint de indicadores con timeout..."
curl -s -m 3 -X POST "http://localhost:3000/api/v1/indicators" \
  -H "Content-Type: application/json" \
  -d '{"symbol":"AAPL","timeframe":"1h","indicators":["adx","rsi","ema"]}' | head -200

echo ""
echo ""
echo "🚀 RESULTADO ESPERADO:"
echo "• Los requests deberían responder en < 3 segundos"
echo "• Si la API de Rust no está disponible, usar fallback inmediatamente"
echo "• Los datos deberían aparecer (reales o simulados)"
echo ""
echo "Para probar en el navegador:"
echo "1. Ve a http://localhost:3000/asset_analysis"
echo "2. Busca 'AAPL' y ve a Multi-Temporal"
echo "3. Debería cargar rápido con datos (reales o fallback)"
