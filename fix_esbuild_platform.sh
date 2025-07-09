#!/bin/bash

echo "🔧 FIXING ESBUILD PLATFORM ISSUE"
echo "================================="

# 1. Verificar la plataforma actual
echo ""
echo "1. 🔍 Verificando plataforma..."
echo "   Arquitectura: $(uname -m)"
echo "   OS: $(uname -s)"

# 2. Limpiar node_modules y reinstalar
echo ""
echo "2. 🧹 Limpiando node_modules..."
rm -rf node_modules
echo "   ✅ node_modules eliminado"

# 3. Limpiar package-lock
echo ""
echo "3. 🗑️  Limpiando package-lock.json..."
rm -f package-lock.json
echo "   ✅ package-lock.json eliminado"

# 4. Limpiar cache de npm
echo ""
echo "4. 🧽 Limpiando cache de npm..."
npm cache clean --force
echo "   ✅ Cache limpiado"

# 5. Reinstalar dependencias
echo ""
echo "5. 📦 Reinstalando dependencias para la plataforma actual..."
npm install
echo "   ✅ Dependencias reinstaladas"

# 6. Verificar que esbuild funcione
echo ""
echo "6. ✅ Verificando esbuild..."
if npx esbuild --version > /dev/null 2>&1; then
    echo "   ✅ esbuild funcionando: $(npx esbuild --version)"
else
    echo "   ❌ esbuild aún no funciona"
    echo "   💡 Intentando reinstalar solo esbuild..."
    npm uninstall esbuild
    npm install esbuild
fi

# 7. Compilar assets
echo ""
echo "7. 🔨 Compilando assets..."
npm run build
echo "   ✅ Assets compilados"

# 8. Verificar archivos generados
echo ""
echo "8. 📋 Verificando archivos generados..."
if [ -f "public/assets/asset_analysis.js" ]; then
    echo "   ✅ asset_analysis.js creado ($(du -h public/assets/asset_analysis.js | cut -f1))"
else
    echo "   ❌ asset_analysis.js NO creado"
fi

if [ -f "public/assets/application.js" ]; then
    echo "   ✅ application.js creado ($(du -h public/assets/application.js | cut -f1))"
else
    echo "   ❌ application.js NO creado"
fi

echo ""
echo "================================="
echo "🎯 PRÓXIMOS PASOS:"
echo ""
echo "1. Si todo salió bien, reinicia el servidor Rails:"
echo "   rails server"
echo ""
echo "2. Ve a: http://localhost:3000/asset_analysis"
echo ""
echo "3. Si persiste el error, usa una solución alternativa:"
echo "   npm install esbuild-wasm"
echo "   # Y modifica esbuild.config.js para usar esbuild-wasm"
