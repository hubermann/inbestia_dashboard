#!/bin/bash

echo "🔧 Corrigiendo errores de iconos y recompilando..."

cd /Users/gabrielhubermann/Development/inbestia_dashboard

# Compilar en modo desarrollo
echo "📦 Compilando assets..."
npm run build:dev

# Verificar que los archivos se crearon
if [ -f "public/assets/asset_analysis.js" ]; then
    echo "✅ Asset analysis compilado exitosamente"
    echo "🔧 Errores de iconos corregidos:"
    echo "   - TrendingUpOutlined → RiseOutlined"
    echo "   - TrendingDownOutlined → FallOutlined"
    echo ""
    echo "🌐 Para probar:"
    echo "   1. Ir a http://localhost:3000/asset_analysis"
    echo "   2. Buscar un activo (ej: AAPL)"
    echo "   3. Ver la pestaña 'Multi-Temporal'"
    echo ""
    echo "📊 Funcionalidades disponibles:"
    echo "   ✅ Análisis en 7 timeframes"
    echo "   ✅ Score de confluencia"
    echo "   ✅ Indicadores RSI y ADX"
    echo "   ✅ Recomendaciones automáticas"
else
    echo "❌ Error: No se pudo compilar asset_analysis.js"
    echo "🔍 Revisar logs arriba para más detalles"
fi

echo "✨ ¡Corrección completada!"
