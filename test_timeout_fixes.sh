#!/bin/bash

echo "🔧 TESTING TIMEOUT FIXES"
echo "========================"

# Test 1: Verificar que el servidor responde
echo ""
echo "1. 🌐 Testing basic server response..."
if curl -s -m 2 "http://localhost:3000/debug" > /dev/null; then
    echo "   ✅ Server responding"
else
    echo "   ❌ Server not responding"
    echo "   💡 Make sure Rails server is running: rails server"
    exit 1
fi

# Test 2: Test quick indicators endpoint
echo ""
echo "2. 🔌 Testing indicators endpoint..."
response=$(curl -s -m 3 -X POST "http://localhost:3000/api/v1/indicators" \
  -H "Content-Type: application/json" \
  -d '{"symbol":"TEST","timeframe":"1h","indicators":["adx","rsi"]}')

if echo "$response" | grep -q "success"; then
    echo "   ✅ Indicators endpoint working"
    echo "   📊 Response type: $(echo "$response" | grep -o '"source":"[^"]*"' || echo 'no source field')"
else
    echo "   ❌ Indicators endpoint failed"
    echo "   📋 Response: $response"
fi

# Test 3: Test asset analysis page
echo ""
echo "3. 📱 Testing asset analysis page..."
if curl -s -m 3 "http://localhost:3000/asset_analysis" | grep -q "asset-analysis-root"; then
    echo "   ✅ Asset analysis page loads"
else
    echo "   ❌ Asset analysis page failed to load"
fi

# Test 4: Check if JS assets exist
echo ""
echo "4. 📦 Checking JavaScript assets..."
if [ -f "public/assets/asset_analysis.js" ]; then
    echo "   ✅ asset_analysis.js exists ($(du -h public/assets/asset_analysis.js | cut -f1))"
else
    echo "   ❌ asset_analysis.js missing"
    echo "   💡 Run: npm run build"
fi

echo ""
echo "========================"
echo "🎯 NEXT STEPS:"
echo ""
echo "1. If all tests pass, go to:"
echo "   http://localhost:3000/asset_analysis"
echo ""
echo "2. Try searching for 'AAPL' or 'TEST'"
echo ""
echo "3. Check browser console (F12) for any JS errors"
echo ""
echo "4. The page should load quickly with fallback data"

echo ""
echo "💡 If you still see timeout errors, the fixes are working"
echo "   and you should see fallback data instead of hanging requests"
