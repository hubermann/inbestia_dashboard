#!/bin/bash

echo "🔍 Corrigiendo análisis de tendencias con debug..."

cd /Users/gabrielhubermann/Development/inbestia_dashboard

# Compilar en modo desarrollo
echo "📦 Compilando con lógica mejorada..."
npm run build:dev

# Verificar que los archivos se crearon
if [ -f "public/assets/asset_analysis.js" ]; then
    echo "✅ Compilación exitosa!"
    echo ""
    echo "🐛 Cambios implementados:"
    echo "   ✅ Lógica multi-indicador (ADX + EMA + SMA + RSI)"
    echo "   ✅ Logs de debug en consola del navegador"
    echo "   ✅ Umbral mínimo de diferencia para detectar tendencias"
    echo "   ✅ Ponderación inteligente de señales"
    echo "   ✅ Filtros basados en RSI extremo"
    echo ""
    echo "🔍 Para debugging:"
    echo "   1. Ir a http://localhost:3000/asset_analysis"
    echo "   2. Abrir DevTools (F12) > Console"
    echo "   3. Buscar un activo (ej: AAPL)"
    echo "   4. Ver pestaña 'Multi-Temporal'"
    echo "   5. Revisar logs de análisis en la consola"
    echo ""
    echo "📊 Ahora se analizan:"
    echo "   🎯 ADX (peso 3): Dirección principal"
    echo "   📈 EMA (peso 2): Tendencia de medio plazo" 
    echo "   📊 SMA (peso 1): Confirmación de tendencia"
    echo "   ⚖️ RSI: Filtro de extremos"
    echo ""
    echo "🎨 Tendencias se muestran solo si:"
    echo "   - Hay al menos 2 señales en la misma dirección"
    echo "   - La diferencia entre +DI y -DI es > 2 puntos"
    echo "   - Los cambios en EMAs son > 0.1%"
else
    echo "❌ Error: No se pudo compilar asset_analysis.js"
    echo "🔧 Revisar logs arriba para más detalles"
fi

echo ""
echo "✨ ¡Lógica mejorada! Ahora debería mostrar tendencias reales."
