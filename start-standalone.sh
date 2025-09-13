#!/bin/bash

echo "🎨 InBestia Dashboard - Standalone Mode (No Conflicts)"
echo "======================================================"

# Function to check if a service is responding
check_service() {
    local url=$1
    local name=$2
    local max_attempts=15
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s "$url" > /dev/null 2>&1; then
            echo "✅ $name is responding"
            return 0
        fi
        echo "⏳ Waiting for $name... (attempt $attempt/$max_attempts)"
        sleep 5
        ((attempt++))
    done
    echo "❌ $name failed to start"
    return 1
}

# Stop any existing services
echo "1. Stopping existing services..."
docker-compose down -v >/dev/null 2>&1
docker-compose -f docker-compose.standalone.yml down -v >/dev/null 2>&1

# Start the standalone system
echo "2. Starting InBestia Dashboard (standalone - no conflicts)..."
docker-compose -f docker-compose.standalone.yml up --build -d

echo "3. Waiting for services to start (this may take a while)..."
sleep 30

# Check services
echo "4. Checking service health..."
check_service "http://localhost:3001/dashboard" "Rails Dashboard (Port 3001)"

echo ""
echo "🎉 InBestia Dashboard Standalone is ready!"
echo "📊 Available services:"
echo "   • Dashboard:    http://localhost:3001/"
echo "   • Asset Analysis: http://localhost:3001/asset_analysis"
echo "   • System Status:  http://localhost:3001/system"
echo "   • PostgreSQL: localhost:5435"
echo ""
echo "🔧 Useful commands:"
echo "   • View logs:     docker-compose -f docker-compose.standalone.yml logs -f"
echo "   • Stop system:   docker-compose -f docker-compose.standalone.yml down"
echo "   • Rebuild:       docker-compose -f docker-compose.standalone.yml up --build"
echo ""
echo "⚠️  PORTS USED (No conflicts with ecosystem):"
echo "   • Rails: 3001 (instead of 3000)"
echo "   • PostgreSQL: 5435 (instead of 5433)"
echo ""
echo "🌐 CONFIGURATION:"
echo "   • API URL: http://host.docker.internal:8080"
echo "   • Mock API: false (connects to real InBestia)"