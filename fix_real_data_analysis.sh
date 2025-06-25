#!/bin/bash

echo "🔧 Corrigiendo análisis de datos reales con muchos ceros..."

cd /Users/gabrielhubermann/Development/inbestia_dashboard

echo "📊 Problema identificado:"
echo "   ✅ La API SÍ está funcionando (no es mock)"
echo "   ❌ Los datos tienen muchos ceros al principio"
echo "   ❌ Nuestro código tomaba el último valor (que podía ser cero)"
echo "   ❌ Los umbrales eran muy altos para las diferencias reales"
echo ""

echo "🔧 Correcciones aplicadas:"
echo "   ✅ Filtrar valores cero de los arrays"
echo "   ✅ Tomar el último valor VÁLIDO (no cero)"
echo "   ✅ Reducir umbral de diferencia DI: 2 → 1 punto"
echo "   ✅ Aumentar sensibilidad: x3 → x5"
echo "   ✅ Análisis EMA mejorado con 3 puntos"
echo "   ✅ Logs de debug más detallados"
echo ""

echo "📦 Compilando frontend..."
npm run build:dev

if [ -f "public/assets/asset_analysis.js" ]; then
    echo "✅ Compilación exitosa!"
    echo ""
    echo "🔍 Para debug detallado:"
    echo "   1. Abrir http://localhost:3000/asset_analysis"
    echo "   2. Abrir DevTools (F12) → Console"
    echo "   3. Buscar MSFT (que sabemos tiene datos)"
    echo "   4. Ver Multi-Temporal"
    echo "   5. Revisar logs como:"
    echo "      === ANALYZING 1d ==="
    echo "      Valid values: {adx: [46.9, 46.86], plus_di: [29.54], minus_di: [10.96]}"
    echo "      DI difference: 18.58"
    echo "      ADX analysis: {trend: 'bullish', confidence: 92.9}"
    echo ""
    echo "🎯 Ahora con los datos reales de MSFT deberías ver:"
    echo "   📈 Varios timeframes ALCISTAS"
    echo "   📉 Algunos timeframes BAJISTAS"
    echo "   ➡️ Pocos LATERALES"
    echo ""
    echo "💡 Los datos reales muestran que MSFT tiene:"
    echo "   - +DI: ~29.54 vs -DI: ~10.96"
    echo "   - Diferencia: ~18.6 puntos = ALCISTA fuerte"
    echo "   - RSI: ~75.9 = zona de sobrecompra"
else
    echo "❌ Error compilando assets"
    exit 1
fi

echo ""
echo "✨ ¡Ahora debería mostrar tendencias reales!"
