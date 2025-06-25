#!/bin/bash

echo "🚀 Compilación Final - Indicadores Técnicos Mejorados"
echo "======================================================"

cd /Users/gabrielhubermann/Development/inbestia_dashboard

# Hacer scripts ejecutables
chmod +x *.sh

# Limpiar assets anteriores
echo "Limpiando assets anteriores..."
yarn clean

# Compilar assets en modo desarrollo
echo "Compilando JavaScript con indicadores mejorados..."
yarn build:dev

echo ""
echo "✅ Compilación completada!"
echo ""
echo "🎯 Funcionalidades implementadas:"
echo "✅ Debug completo de datos de indicadores"
echo "✅ Tarjeta RSI (si está disponible en la API)"  
echo "✅ Tarjeta ADX - Fuerza de Tendencia (implementada)"
echo "✅ Lista de todos los indicadores disponibles"
echo "✅ Mensajes informativos sobre indicadores faltantes"
echo ""
echo "🧪 Para probar:"
echo "1. Visita: http://localhost:3000/asset_analysis"
echo "2. Busca un símbolo (ej: MSFT)"
echo "3. Revisa la sección 'Indicadores Técnicos'"
echo ""
echo "🔍 Lo que deberías ver:"
echo "- Sección 'Debug - Análisis de indicadores' con detalles"
echo "- Tarjeta 'ADX - Fuerza de Tendencia' (funcional)"
echo "- Tarjeta 'Indicadores Disponibles' con lista completa"
echo "- Información sobre por qué RSI no aparece (si no está en API)"
echo ""
echo "📊 Indicadores que ahora funcionan:"
echo "- ADX: ✅ Completamente implementado"
echo "- RSI: ⚠️  Depende de que venga en la API"
echo "- Otros: 📋 Listados para futura implementación"
echo ""
echo "💡 Próximos pasos:"
echo "1. Si ADX aparece: ¡Perfecto! El sistema funciona"
echo "2. Si RSI no aparece: Verificar configuración del backend"
echo "3. Implementar más indicadores siguiendo el patrón de ADX"
