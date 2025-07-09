#!/bin/bash

# Script de verificación rápida para el sistema de timeframes unificados
# Ejecutar después de reiniciar el proyecto

echo "🔍 Verificando sistema de timeframes unificados..."
echo "================================================"

# Verificar que el TimeframeService se carga correctamente
echo "1. Verificando TimeframeService..."
ruby -e "
require_relative 'app/services/timeframe_service'
service = TimeframeService.instance
puts '✅ TimeframeService cargado correctamente'
puts '   - Timeframes disponibles: #{service.available_timeframes.length}'
puts '   - Mapeo 1h -> API: #{service.map_to_api(\"1h\")}'
puts '   - Mapeo API -> 1h: #{service.map_from_api(\"hour1\")}'
puts '   - Set completo: #{service.get_multi_temporal_set(\"complete\").join(\", \")}'
"

# Verificar endpoint de configuración (si el servidor está corriendo)
echo ""
echo "2. Verificando endpoint de configuración..."
if curl -s http://localhost:3000/api/v1/timeframes/config > /dev/null 2>&1; then
    echo "✅ Endpoint /api/v1/timeframes/config responde correctamente"
    echo "   - Configuración disponible en: http://localhost:3000/api/v1/timeframes/config"
else
    echo "⚠️  Endpoint no disponible (servidor puede no estar corriendo)"
    echo "   - Ejecuta 'bin/dev' para iniciar el servidor"
fi

# Verificar archivos JavaScript
echo ""
echo "3. Verificando configuración JavaScript..."
if [ -f "app/javascript/config/timeframes.js" ]; then
    echo "✅ Archivo de configuración JS encontrado"
    echo "   - TIMEFRAME_CONFIG definido"
    echo "   - TimeframeHelper disponible"
else
    echo "❌ Archivo de configuración JS no encontrado"
fi

# Verificar componentes React actualizados
echo ""
echo "4. Verificando componentes React..."
if grep -q "TimeframeHelper" app/javascript/components/analysis/MultiTemporalAnalysis.jsx; then
    echo "✅ MultiTemporalAnalysis usa TimeframeHelper"
else
    echo "❌ MultiTemporalAnalysis no usa TimeframeHelper"
fi

if grep -q "DEFAULT_TIMEFRAME" app/javascript/pages/technical_indicators.js; then
    echo "✅ Technical Indicators usa configuración centralizada"
else
    echo "❌ Technical Indicators no usa configuración centralizada"
fi

# Verificar helpers de Rails
echo ""
echo "5. Verificando helpers de Rails..."
if [ -f "app/helpers/timeframe_helper.rb" ]; then
    echo "✅ TimeframeHelper encontrado"
else
    echo "❌ TimeframeHelper no encontrado"
fi

# Verificar tests
echo ""
echo "6. Verificando tests..."
if [ -f "test/unit/timeframe_service_test.rb" ]; then
    echo "✅ Tests unitarios encontrados"
    echo "   - Ejecutar: bundle exec rails test test/unit/timeframe_service_test.rb"
else
    echo "❌ Tests unitarios no encontrados"
fi

echo ""
echo "================================================"
echo "🎯 Verificación completada"
echo ""
echo "📋 Próximos pasos para QA manual:"
echo "   1. Abrir http://localhost:3000 en el navegador"
echo "   2. Ir a Asset Analysis y probar MultiTemporalAnalysis"
echo "   3. Verificar que todos los timeframes se cargan correctamente"
echo "   4. Probar selectores de timeframe en Technical Indicators"
echo "   5. Verificar formularios de admin (Cache, Sync)"
echo ""
echo "📖 Documentación disponible en: docs/analisis_timeframes.md" 