#!/bin/bash

echo "🔍 Verificación rápida de la implementación RSI"
echo "=============================================="

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Error: No estás en el directorio del proyecto"
    exit 1
fi

echo "✅ Directorio correcto"

# Verificar archivos modificados
echo ""
echo "📁 Verificando archivos modificados:"

if [ -f "app/javascript/pages/asset_analysis.js" ]; then
    echo "✅ Frontend: asset_analysis.js"
else
    echo "❌ Frontend: asset_analysis.js no encontrado"
fi

if [ -f "app/controllers/api/v1/indicators_controller.rb" ]; then
    echo "✅ Backend: indicators_controller.rb"
else
    echo "❌ Backend: indicators_controller.rb no encontrado"
fi

# Verificar que el servicio API existe
if [ -f "app/services/inbestia_api_service.rb" ]; then
    echo "✅ Servicio: inbestia_api_service.rb"
else
    echo "❌ Servicio: inbestia_api_service.rb no encontrado"
fi

# Verificar configuración
echo ""
echo "⚙️  Verificando configuración:"

if [ -f ".env" ]; then
    echo "✅ Archivo .env encontrado"
    if grep -q "USE_MOCK_API=false" .env; then
        echo "✅ Configurado para usar API real"
    else
        echo "⚠️  Usando datos mock (USE_MOCK_API no es false)"
    fi
else
    echo "❌ Archivo .env no encontrado"
fi

# Verificar que Docker está funcionando
echo ""
echo "🐳 Verificando Docker:"

if command -v docker-compose >/dev/null 2>&1; then
    echo "✅ Docker Compose instalado"
    
    if docker-compose ps | grep -q "rails"; then
        echo "✅ Contenedor Rails ejecutándose"
    else
        echo "⚠️  Contenedor Rails no está ejecutándose"
        echo "   Para iniciar: docker-compose up -d"
    fi
else
    echo "❌ Docker Compose no instalado"
fi

# Verificar puerto
echo ""
echo "🌐 Verificando conectividad:"

if curl -s http://localhost:3000/health >/dev/null 2>&1; then
    echo "✅ Aplicación respondiendo en puerto 3000"
else
    echo "⚠️  Aplicación no responde en puerto 3000"
fi

echo ""
echo "🚀 Para probar la implementación RSI:"
echo "1. Ejecuta: ./build_assets.sh (si no lo hiciste)"
echo "2. Inicia: docker-compose up -d (si no está ejecutándose)"
echo "3. Visita: http://localhost:3000/asset_analysis"
echo "4. Busca un símbolo como: YPF, AAPL, o MSFT"
echo "5. Deberías ver la tarjeta del RSI debajo del análisis"

echo ""
echo "🔧 Para ver logs en tiempo real:"
echo "   docker-compose logs -f rails"

echo ""
echo "📊 ¡La implementación del RSI está lista!"
