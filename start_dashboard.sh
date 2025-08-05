#!/bin/bash

echo "🚀 Iniciando inBestia Dashboard..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para log
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

info() {
    echo -e "${BLUE}[INFO] $1${NC}"
}

# Verificar que estamos en el directorio correcto
if [ ! -f "Gemfile" ]; then
    error "No se encontró Gemfile. Asegúrate de estar en el directorio inbestia_dashboard"
    exit 1
fi

# Verificar que Ruby y Rails estén instalados
if ! command -v ruby &> /dev/null; then
    error "Ruby no está instalado"
    exit 1
fi

if ! command -v rails &> /dev/null; then
    error "Rails no está instalado"
    exit 1
fi

# Verificar que las dependencias estén instaladas
log "Verificando dependencias..."

# Verificar si bundle está instalado
if ! command -v bundle &> /dev/null; then
    error "Bundler no está instalado. Instálalo con: gem install bundler"
    exit 1
fi

# Instalar dependencias de Ruby si no están instaladas
if [ ! -d "vendor/bundle" ]; then
    log "Instalando dependencias de Ruby..."
    bundle install
fi

# Verificar si npm está instalado
if ! command -v npm &> /dev/null; then
    error "npm no está instalado"
    exit 1
fi

# Instalar dependencias de Node.js si no están instaladas
if [ ! -d "node_modules" ]; then
    log "Instalando dependencias de Node.js..."
    npm install
fi

# Verificar si esbuild está instalado
if ! npm list esbuild &> /dev/null; then
    log "Instalando esbuild..."
    npm install esbuild
fi

# Compilar assets si no existen
if [ ! -f "public/assets/dashboard.js" ] || [ ! -f "public/assets/layout_bundle.js" ]; then
    log "Compilando assets JavaScript..."
    npm run build
fi

# Verificar si el directorio builds existe
if [ ! -d "public/assets/builds" ]; then
    log "Creando directorio builds..."
    mkdir -p public/assets/builds
fi

# Verificar si hay un proceso de Rails ejecutándose en el puerto 3000
if lsof -i :3000 >/dev/null 2>&1; then
    warning "Puerto 3000 ya está en uso. Intentando liberarlo..."
    
    # Buscar y terminar procesos de Rails/Puma en el puerto 3000
    pkill -f "rails server.*3000" 2>/dev/null
    pkill -f "puma.*3000" 2>/dev/null
    
    # Esperar un momento
    sleep 3
    
    # Verificar si el puerto está libre
    if lsof -i :3000 >/dev/null 2>&1; then
        error "No se pudo liberar el puerto 3000. Intenta manualmente:"
        echo "  lsof -i :3000"
        echo "  kill -9 <PID>"
        exit 1
    fi
fi

# Eliminar archivo PID si existe
if [ -f "tmp/pids/server.pid" ]; then
    log "Eliminando archivo PID anterior..."
    rm -f tmp/pids/server.pid
fi

# Iniciar el servidor Rails
log "Iniciando servidor Rails..."
rails server -p 3000 -b 0.0.0.0

# El script termina cuando el servidor se detiene 