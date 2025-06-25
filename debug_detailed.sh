#!/bin/bash

echo "🔍 Agregando logs detallados para debugging..."

cd /Users/gabrielhubermann/Development/inbestia_dashboard

# Compilar en modo desarrollo
echo "📦 Compilando con logs de debug extensivos..."
npm run build:dev

# Verificar que los archivos se crearon
if [ -f "public/assets/asset_analysis.js" ]; then
    echo "✅ Compilación exitosa!"
    echo ""
    echo "🐛 INSTRUCCIONES PARA DEBUG:"
    echo ""
    echo "1. 📱 Abrir navegador en:"
    echo "   http://localhost:3000/asset_analysis"
    echo ""
    echo "2. 🛠️ Abrir DevTools:"
    echo "   - Chrome: F12 o Ctrl+Shift+I"
    echo "   - Firefox: F12 o Ctrl+Shift+K"
    echo "   - Safari: Cmd+Option+I"
    echo ""
    echo "3. 📝 Ir a la pestaña 'Console'"
    echo ""
    echo "4. 🔍 Buscar un activo:"
    echo "   - Ingresar 'AAPL' en el campo de búsqueda"
    echo "   - Hacer clic en 'Analizar'"
    echo ""
    echo "5. ⏰ Ir a pestaña 'Multi-Temporal'"
    echo "   - Debería aparecer logs como:"
    echo "   === STARTING MULTI-TEMPORAL ANALYSIS ==="
    echo "   Symbol: AAPL"
    echo "   Fetching data for 1M..."
    echo "   Response for 1M: 200"
    echo "   Data for 1M: {...}"
    echo ""
    echo "6. 📊 Si ves errores 404 o datos vacíos:"
    echo "   - La API no está respondiendo correctamente"
    echo "   - Verificar configuración de backend"
    echo ""
    echo "7. 📋 Si ves 'indicators: {}' vacío:"
    echo "   - Los datos llegan pero están en formato incorrecto"
    echo "   - Copiar y enviar el log completo"
    echo ""
    echo "❗ IMPORTANTE: Si no ves ningún log en la consola,"
    echo "   significa que hay un error de JavaScript que impide"
    echo "   que el componente se ejecute."
else
    echo "❌ Error: No se pudo compilar asset_analysis.js"
    echo "🔧 Revisar logs arriba para más detalles"
fi

echo ""
echo "✨ ¡Listo para debugging detallado!"
