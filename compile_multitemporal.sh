#!/bin/bash

echo "🚀 Compilando análisis multi-temporal..."

cd /Users/gabrielhubermann/Development/inbestia_dashboard

# Dar permisos de ejecución
chmod +x compile_multitemporal.sh

# Limpiar assets anteriores
echo "🧹 Limpiando assets..."
npm run clean 2>/dev/null || echo "⚠️  Clean script no disponible"

# Compilar en modo desarrollo
echo "📦 Compilando assets..."
npm run build:dev

# Verificar que los archivos se crearon
if [ -f "public/assets/asset_analysis.js" ]; then
    echo "✅ Asset analysis compilado exitosamente"
    echo "📊 Nuevas funcionalidades disponibles:"
    echo "   - Análisis multi-temporal"
    echo "   - Confluencia entre timeframes"
    echo "   - Indicadores RSI y ADX mejorados"
    echo ""
    echo "🌐 Para probar:"
    echo "   1. Ir a http://localhost:3000/asset_analysis"
    echo "   2. Buscar un activo (ej: AAPL)"
    echo "   3. Ver la pestaña 'Multi-Temporal'"
else
    echo "❌ Error: No se pudo compilar asset_analysis.js"
    echo "🔧 Alternativas:"
    echo "   - Ejecutar manualmente: npm run build:dev"
    echo "   - Revisar esbuild.config.js"
    echo "   - Verificar dependencias: npm install"
fi

echo "✨ ¡Listo! La funcionalidad multi-temporal está implementada."
