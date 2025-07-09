#!/bin/bash
set -e

echo "=== DIAGNÓSTICO API INBESTIA ==="

# 1. Verificar si la API de Rust está corriendo
echo "1. Verificando si la API de Rust está corriendo..."
if curl -s -f "http://192.168.65.254:8080/health" > /dev/null 2>&1; then
    echo "✅ API de Rust está corriendo en puerto 8080"
    curl -s "http://192.168.65.254:8080/health" | jq . 2>/dev/null || echo "$(curl -s "http://192.168.65.254:8080/health")"
else
    echo "❌ API de Rust NO está accesible en http://192.168.65.254:8080/health"
    echo "Intentando con localhost..."
    if curl -s -f "http://localhost:8080/health" > /dev/null 2>&1; then
        echo "✅ API accesible en localhost:8080"
    else
        echo "❌ API NO accesible en localhost:8080"
    fi
fi

echo ""

# 2. Verificar endpoint de análisis
echo "2. Verificando endpoint de análisis..."
if curl -s -f "http://192.168.65.254:8080/api/v1/analyze" -X POST \
   -H "Content-Type: application/json" \
   -H "Authorization: Bearer inbestia2025key" \
   -d '{"symbol":"MSFT","timeframe":"1h","include_fundamental":true}' > /dev/null 2>&1; then
    echo "✅ Endpoint de análisis responde"
    curl -s "http://192.168.65.254:8080/api/v1/analyze" -X POST \
       -H "Content-Type: application/json" \
       -H "Authorization: Bearer inbestia2025key" \
       -d '{"symbol":"MSFT","timeframe":"1h","include_fundamental":true}' | head -10
else
    echo "❌ Endpoint de análisis NO responde"
fi

echo ""

# 3. Verificar que Docker puede conectarse
echo "3. Verificando conectividad desde contenedor Rails..."
docker-compose exec rails curl -s -f "http://host.docker.internal:8080/health" || echo "❌ No se puede conectar desde Rails container"

echo ""

# 4. Verificar logs del proyecto Rust
echo "4. Últimos logs del proyecto Rust:"
cd /Users/gabrielhubermann/Development/inbestia
if [ -f "Cargo.toml" ]; then
    echo "Proyecto Rust encontrado, verificando estado..."
    if docker ps | grep -q "inbestia_timescaledb"; then
        echo "✅ Base de datos TimescaleDB está corriendo"
    else
        echo "❌ Base de datos TimescaleDB NO está corriendo"
        echo "Iniciando base de datos..."
        docker-compose up -d timescaledb
    fi
else
    echo "❌ No se encontró proyecto Rust en el directorio esperado"
fi
