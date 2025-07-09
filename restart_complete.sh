#!/bin/bash

# =============================================================================
# inBestia Dashboard - Complete Restart Script
# =============================================================================
# Este script hace un reinicio completo del proyecto:
# 1. Detiene todos los procesos
# 2. Limpia cache y archivos temporales
# 3. Recompila assets
# 4. Reinicia el servidor
# 5. Verifica que todo funcione
# =============================================================================

set -e  # Exit on any error

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para imprimir con colores
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Función para verificar si un comando existe
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Función para esperar con spinner
wait_with_spinner() {
    local pid=$1
    local delay=0.1
    local spinstr='|/-\'
    while [ "$(ps a | awk '{print $1}' | grep $pid)" ]; do
        local temp=${spinstr#?}
        printf " [%c]  " "$spinstr"
        local spinstr=$temp${spinstr%"$temp"}
        sleep $delay
        printf "\b\b\b\b\b\b"
    done
    printf "    \b\b\b\b"
}

echo "============================================================================="
echo "🚀 inBestia Dashboard - Complete Restart Script"
echo "============================================================================="
echo ""

# =============================================================================
# PASO 1: Detener todos los procesos
# =============================================================================
print_status "Paso 1/6: Deteniendo procesos existentes..."

# Detener servidor Rails
if pgrep -f "rails server" > /dev/null; then
    print_status "Deteniendo servidor Rails..."
    pkill -f "rails server" || true
    sleep 2
fi

# Detener otros procesos que puedan estar usando el puerto 3000
if lsof -ti:3000 > /dev/null 2>&1; then
    print_status "Deteniendo procesos en puerto 3000..."
    lsof -ti:3000 | xargs kill -9 || true
    sleep 1
fi

# Detener procesos de esbuild/webpack si están corriendo
if pgrep -f "esbuild\|webpack" > /dev/null; then
    print_status "Deteniendo procesos de build..."
    pkill -f "esbuild\|webpack" || true
fi

print_success "Procesos detenidos correctamente"

# =============================================================================
# PASO 2: Limpiar cache y archivos temporales
# =============================================================================
print_status "Paso 2/6: Limpiando cache y archivos temporales..."

# Limpiar cache de Rails
if [ -d "tmp/cache" ]; then
    rm -rf tmp/cache/*
    print_status "Cache de Rails limpiado"
fi

# Limpiar PID files
if [ -f "tmp/pids/server.pid" ]; then
    rm -f tmp/pids/server.pid
    print_status "PID file eliminado"
fi

# Limpiar logs antiguos (opcional)
if [ "$1" = "--clean-logs" ]; then
    if [ -d "log" ]; then
        find log -name "*.log" -size +10M -delete
        print_status "Logs grandes eliminados"
    fi
fi

# Limpiar node_modules si se especifica
if [ "$1" = "--clean-node" ]; then
    print_warning "Limpiando node_modules (esto puede tomar tiempo)..."
    rm -rf node_modules
    rm -f package-lock.json yarn.lock
    print_status "Instalando dependencias de Node.js..."
    npm install
fi

print_success "Limpieza completada"

# =============================================================================
# PASO 3: Verificar dependencias
# =============================================================================
print_status "Paso 3/6: Verificando dependencias..."

# Verificar Ruby
if command_exists ruby; then
    RUBY_VERSION=$(ruby -v | cut -d' ' -f2)
    print_status "Ruby version: $RUBY_VERSION"
else
    print_error "Ruby no está instalado"
    exit 1
fi

# Verificar Node.js
if command_exists node; then
    NODE_VERSION=$(node -v)
    print_status "Node.js version: $NODE_VERSION"
else
    print_error "Node.js no está instalado"
    exit 1
fi

# Verificar npm
if command_exists npm; then
    NPM_VERSION=$(npm -v)
    print_status "npm version: $NPM_VERSION"
else
    print_error "npm no está instalado"
    exit 1
fi

print_success "Dependencias verificadas"

# =============================================================================
# PASO 4: Recompilar assets
# =============================================================================
print_status "Paso 4/6: Recompilando assets..."

# Verificar si esbuild necesita fix
if [ ! -f "esbuild.config.fixed.js" ]; then
    print_warning "esbuild.config.fixed.js no encontrado, aplicando fix..."
    if [ -f "fix_esbuild_platform.sh" ]; then
        chmod +x fix_esbuild_platform.sh
        ./fix_esbuild_platform.sh
    fi
fi

# Compilar assets
print_status "Compilando assets con npm..."
if npm run build; then
    print_success "Assets compilados correctamente"
else
    print_warning "Error en npm run build, intentando con yarn..."
    if command_exists yarn; then
        yarn build
        print_success "Assets compilados con yarn"
    else
        print_error "No se pudo compilar assets"
        exit 1
    fi
fi

# Verificar que los assets se crearon
if [ ! -f "public/assets/asset_analysis.js" ]; then
    print_warning "asset_analysis.js no encontrado, intentando compilación manual..."
    npx esbuild app/javascript/pages/asset_analysis.js --bundle --outfile=public/assets/asset_analysis.js --format=iife
fi

print_success "Assets listos"

# =============================================================================
# PASO 5: Verificar base de datos
# =============================================================================
print_status "Paso 5/6: Verificando base de datos..."

# Verificar si PostgreSQL está corriendo
if command_exists pg_isready; then
    if pg_isready -q; then
        print_status "PostgreSQL está corriendo"
    else
        print_warning "PostgreSQL no está corriendo, intentando iniciarlo..."
        if command_exists brew; then
            brew services start postgresql@14 || brew services start postgresql
        fi
    fi
fi

# Ejecutar migraciones si es necesario
print_status "Verificando migraciones..."
if bin/rails db:migrate:status | grep -q "down"; then
    print_status "Ejecutando migraciones pendientes..."
    bin/rails db:migrate
    print_success "Migraciones completadas"
else
    print_status "Base de datos está actualizada"
fi

print_success "Base de datos verificada"

# =============================================================================
# PASO 6: Iniciar servidor
# =============================================================================
print_status "Paso 6/6: Iniciando servidor Rails..."

# Iniciar servidor en background
print_status "Iniciando servidor en puerto 3000..."
bin/rails server -p 3000 -b 0.0.0.0 > /dev/null 2>&1 &
SERVER_PID=$!

# Esperar a que el servidor esté listo
print_status "Esperando a que el servidor esté listo..."
for i in {1..30}; do
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        print_success "Servidor iniciado correctamente en http://localhost:3000"
        break
    fi
    if [ $i -eq 30 ]; then
        print_error "El servidor no respondió después de 30 segundos"
        exit 1
    fi
    sleep 1
done

# =============================================================================
# VERIFICACIÓN FINAL
# =============================================================================
echo ""
echo "============================================================================="
print_status "Verificación final..."

# Test básico del servidor
if curl -s http://localhost:3000 > /dev/null; then
    print_success "✅ Servidor Rails respondiendo"
else
    print_error "❌ Servidor Rails no responde"
fi

# Test del endpoint de debug
if curl -s http://localhost:3000/debug > /dev/null; then
    print_success "✅ Endpoint de debug funcionando"
else
    print_warning "⚠️  Endpoint de debug no responde"
fi

# Test del endpoint de timeframes
if curl -s http://localhost:3000/api/v1/timeframes/config > /dev/null; then
    print_success "✅ Endpoint de timeframes funcionando"
else
    print_warning "⚠️  Endpoint de timeframes no responde"
fi

# Test del endpoint de indicadores
if curl -s -X POST http://localhost:3000/api/v1/indicators \
    -H "Content-Type: application/json" \
    -d '{"symbol":"TEST","timeframe":"1h","indicators":["rsi"]}' > /dev/null; then
    print_success "✅ Endpoint de indicadores funcionando"
else
    print_warning "⚠️  Endpoint de indicadores no responde"
fi

echo ""
echo "============================================================================="
print_success "🎉 Reinicio completo finalizado!"
echo ""
echo "📋 URLs disponibles:"
echo "   • Dashboard principal: http://localhost:3000"
echo "   • Asset Analysis: http://localhost:3000/asset_analysis"
echo "   • Debug: http://localhost:3000/debug"
echo ""
echo "🔧 Comandos útiles:"
echo "   • Ver logs: tail -f log/development.log"
echo "   • Detener servidor: pkill -f 'rails server'"
echo "   • Debug completo: ./debug_live.sh all"
echo ""
echo "📝 Notas:"
echo "   • Los datos mostrados son simulados para demostración"
echo "   • La API externa está en modo fallback"
echo "   • Revisa la consola del navegador para logs detallados"
echo "============================================================================="

# Guardar PID del servidor
echo $SERVER_PID > .server.pid
print_status "PID del servidor guardado en .server.pid"

exit 0 