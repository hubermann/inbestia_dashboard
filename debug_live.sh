#!/bin/bash

echo "🔍 DEBUGGING ASSET ANALYSIS - LIVE LOGS"
echo "========================================"

# Función para mostrar logs en tiempo real
monitor_logs() {
    echo ""
    echo "📊 Monitoring Rails logs..."
    echo "   Press Ctrl+C to stop"
    echo ""
    
    # Limpiar log previo y empezar fresh
    echo "=== STARTING FRESH DEBUG SESSION ===" >> log/development.log
    
    # Monitorear logs en tiempo real
    tail -f log/development.log | grep -E "(asset_analysis|AssetAnalysis|indicators|timeout|error|ERROR)" --line-buffered
}

# Función para test directo
test_direct() {
    echo ""
    echo "🎯 Testing direct endpoints..."
    
    echo ""
    echo "1. Testing root page..."
    curl -s -m 2 "http://localhost:3000/" | head -5
    
    echo ""
    echo "2. Testing asset_analysis controller..."
    curl -s -m 5 "http://localhost:3000/asset_analysis" | head -10
    
    echo ""
    echo "3. Testing indicators API..."
    curl -s -m 3 -X POST "http://localhost:3000/api/v1/indicators" \
      -H "Content-Type: application/json" \
      -d '{"symbol":"TEST","timeframe":"1h","indicators":["rsi"]}' | head -5
}

# Función para verificar procesos
check_processes() {
    echo ""
    echo "🔍 Checking running processes..."
    
    echo ""
    echo "Rails server:"
    ps aux | grep "rails server" | grep -v grep || echo "   ❌ No Rails server found"
    
    echo ""
    echo "Ruby processes:"
    ps aux | grep ruby | grep -v grep | head -3
    
    echo ""
    echo "Port 3000:"
    lsof -i :3000 || echo "   ❌ Nothing listening on port 3000"
}

# Función para verificar archivos
check_files() {
    echo ""
    echo "📁 Checking critical files..."
    
    files=(
        "app/controllers/asset_analysis_controller.rb"
        "app/views/asset_analysis/index.html.erb"
        "app/javascript/pages/asset_analysis.js"
        "public/assets/asset_analysis.js"
        "config/routes.rb"
    )
    
    for file in "${files[@]}"; do
        if [ -f "$file" ]; then
            echo "   ✅ $file ($(du -h "$file" | cut -f1))"
        else
            echo "   ❌ $file MISSING"
        fi
    done
}

# Menú principal
case "$1" in
    "logs"|"")
        monitor_logs
        ;;
    "test")
        test_direct
        ;;
    "processes")
        check_processes
        ;;
    "files")
        check_files
        ;;
    "all")
        check_processes
        check_files
        test_direct
        echo ""
        echo "🔍 Now monitoring logs (Ctrl+C to stop)..."
        monitor_logs
        ;;
    *)
        echo ""
        echo "Usage: $0 [logs|test|processes|files|all]"
        echo ""
        echo "  logs       - Monitor Rails logs in real time (default)"
        echo "  test       - Test endpoints directly"
        echo "  processes  - Check running processes"
        echo "  files      - Check if critical files exist"
        echo "  all        - Run all checks then monitor logs"
        echo ""
        echo "Examples:"
        echo "  $0              # Monitor logs"
        echo "  $0 all          # Full diagnostic"
        echo "  $0 test         # Quick endpoint test"
        ;;
esac
