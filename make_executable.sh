#!/bin/bash

echo "🔧 Haciendo scripts ejecutables..."

chmod +x /Users/gabrielhubermann/Development/inbestia_dashboard/compile_debug.sh
chmod +x /Users/gabrielhubermann/Development/inbestia_dashboard/diagnostico_rsi.sh  
chmod +x /Users/gabrielhubermann/Development/inbestia_dashboard/build_assets.sh
chmod +x /Users/gabrielhubermann/Development/inbestia_dashboard/verificar_rsi.sh

echo "✅ Todos los scripts son ahora ejecutables"
echo ""
echo "🚀 Para debuggear el problema RSI:"
echo "1. ./compile_debug.sh (compila assets con debug)"
echo "2. ./diagnostico_rsi.sh (diagnóstico completo)"
echo ""
echo "📊 Para verificación general:"
echo "- ./verificar_rsi.sh (verificación rápida)"
echo "- ./build_assets.sh (compilación normal)"
