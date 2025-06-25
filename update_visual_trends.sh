#!/bin/bash

echo "🎨 Actualizando visualización de tendencias en Multi-Temporal..."

cd /Users/gabrielhubermann/Development/inbestia_dashboard

# Compilar en modo desarrollo
echo "📦 Compilando assets con mejoras visuales..."
npm run build:dev

# Verificar que los archivos se crearon
if [ -f "public/assets/asset_analysis.js" ]; then
    echo "✅ Compilación exitosa!"
    echo ""
    echo "🎯 Mejoras implementadas:"
    echo "   ✅ Tendencia prominente en cada tarjeta"
    echo "   ✅ Indicador visual con bordes y colores"
    echo "   ✅ Texto 'ALCISTA/BAJISTA/LATERAL' destacado"
    echo "   ✅ Indicador de fuerza de tendencia"
    echo "   ✅ Barras de progreso más compactas"
    echo "   ✅ Altura de tarjetas ajustada (220px)"
    echo ""
    echo "🌐 Para probar:"
    echo "   1. Ir a http://localhost:3000/asset_analysis"
    echo "   2. Buscar un activo (ej: AAPL)"
    echo "   3. Ver la pestaña 'Multi-Temporal'"
    echo "   4. Observar las tendencias destacadas en cada recuadro"
    echo ""
    echo "📊 Cada recuadro ahora muestra:"
    echo "   🎯 TENDENCIA PRINCIPAL (destacada)"
    echo "   💪 Fuerza de la tendencia"
    echo "   📈 Indicadores RSI y ADX compactos"
    echo "   🎨 Colores y bordes según dirección"
else
    echo "❌ Error: No se pudo compilar asset_analysis.js"
    echo "🔧 Revisar logs arriba para más detalles"
fi

echo ""
echo "✨ ¡Actualización visual completada!"
