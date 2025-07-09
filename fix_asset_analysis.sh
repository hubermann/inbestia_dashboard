#!/bin/bash

echo "🚀 FIXING ASSET ANALYSIS - Step by Step"
echo "========================================"

# 1. Verificar que estamos en la carpeta correcta
echo ""
echo "1. 📁 Verificando directorio..."
if [ ! -f "Gemfile" ]; then
    echo "   ❌ No encontré Gemfile. Ejecuta este script desde la carpeta inbestia_dashboard"
    exit 1
fi
echo "   ✅ Estamos en la carpeta correcta"

# 2. Verificar que existe el archivo asset_analysis.js
echo ""
echo "2. 📱 Verificando archivo asset_analysis.js..."
if [ ! -f "app/javascript/pages/asset_analysis.js" ]; then
    echo "   ❌ El archivo asset_analysis.js no existe"
    echo "   💡 Ejecutando: npm run build para crearlo"
    npm run build
else
    echo "   ✅ El archivo asset_analysis.js existe"
fi

# 3. Compilar assets
echo ""
echo "3. 🔨 Compilando assets JavaScript..."
npm run build
echo "   ✅ Assets compilados"

# 4. Verificar que se crearon los archivos en public/assets
echo ""
echo "4. 📦 Verificando archivos generados..."
if [ -f "public/assets/asset_analysis.js" ]; then
    echo "   ✅ public/assets/asset_analysis.js creado ($(du -h public/assets/asset_analysis.js | cut -f1))"
else
    echo "   ❌ public/assets/asset_analysis.js NO se creó"
fi

# 5. Verificar el controller
echo ""
echo "5. 🎛️  Verificando AssetAnalysisController..."
if grep -q "class AssetAnalysisController" app/controllers/asset_analysis_controller.rb; then
    echo "   ✅ AssetAnalysisController existe"
else
    echo "   ❌ AssetAnalysisController no encontrado"
fi

# 6. Compilar CSS también
echo ""
echo "6. 🎨 Compilando CSS..."
npm run build:css
echo "   ✅ CSS compilado"

# 7. Verificar servidor Rails
echo ""
echo "7. 🌐 Verificando servidor Rails..."
if pgrep -f "rails server" > /dev/null; then
    echo "   ✅ Servidor Rails está corriendo"
    echo "   💡 Reinicia el servidor para asegurar que cargue los nuevos assets:"
    echo "      Ctrl+C en la terminal del servidor, luego: rails server"
else
    echo "   ❌ Servidor Rails no está corriendo"
    echo "   💡 Ejecuta: rails server"
fi

echo ""
echo "========================================"
echo "🎯 PRÓXIMOS PASOS:"
echo ""
echo "1. Reinicia el servidor Rails:"
echo "   rails server"
echo ""
echo "2. Ve a: http://localhost:3000/asset_analysis"
echo ""
echo "3. Abre las herramientas de desarrollador (F12):"
echo "   - Console tab: busca errores JavaScript"
echo "   - Network tab: verifica que asset_analysis.js se cargue"
echo ""
echo "4. Si sigue sin funcionar:"
echo "   - Ve a http://localhost:3000/debug/asset_analysis"
echo "   - Comparte el resultado"
echo ""
echo "5. Logs en tiempo real:"
echo "   tail -f log/development.log"
