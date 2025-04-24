#!/bin/bash
# Script para probar la conectividad con la API de inBestia

echo "===== Script de diagnóstico de conexión con API inBestia ====="
echo ""

# Obtener la URL de la API del entorno
API_URL=${INBESTIA_API_URL:-"http://api-service:8080/api/v1"}
API_HOST=$(echo $API_URL | sed -E 's|^https?://([^:/]+).*|\1|')
API_PORT=$(echo $API_URL | sed -E 's|^https?://[^:]+:([0-9]+).*|\1|')
API_PATH=$(echo $API_URL | sed -E 's|^https?://[^/]+(/.*)?|\1|')

echo "Información de conexión:"
echo "URL de API: $API_URL"
echo "Host: $API_HOST"
echo "Puerto: $API_PORT"
echo "Path: $API_PATH"
echo ""

# Verificar resolución de DNS
echo "===== Verificando resolución DNS para $API_HOST ====="
if [ "$API_HOST" = "api-service" ]; then
  echo "api-service es un nombre configurado en /etc/hosts, verificando:"
  cat /etc/hosts | grep api-service
else
  echo "Resolviendo DNS para $API_HOST:"
  getent hosts $API_HOST || echo "No se pudo resolver el host. Esto podría ser normal para IPs."
fi
echo ""

# Verificar conectividad de red
echo "===== Verificando conectividad de red ====="
echo "Realizando ping a $API_HOST:"
ping -c 4 $API_HOST || echo "El ping falló. Esto podría deberse a que el host tiene el ping deshabilitado."
echo ""

# Prueba de puerto
echo "===== Verificando si el puerto $API_PORT está abierto ====="
echo "Intentando conexión TCP a $API_HOST:$API_PORT:"
timeout 5 bash -c "</dev/tcp/$API_HOST/$API_PORT" && echo "Puerto abierto!" || echo "Puerto cerrado o no accesible."
echo ""

# Prueba HTTP con curl
echo "===== Probando conexión HTTP con curl ====="
echo "1. Consultando info sin API key:"
curl -v $API_URL/info 2>&1 | grep -E '(HTTP|< Server:|< Content-Type:)' | sed 's/</  /'
echo ""

echo "2. Consultando info con API key:"
API_KEY=${INBESTIA_API_KEY:-"inbestia2025key"}
curl -v -H "Authorization: Bearer $API_KEY" $API_URL/info 2>&1 | grep -E '(HTTP|< Server:|< Content-Type:)' | sed 's/</  /'
echo ""

echo "3. Consultando directamente a la IP y puerto (sin path API):"
BASE_URL=$(echo $API_URL | sed -E 's|^(https?://[^/]+).*|\1|')
curl -v $BASE_URL/info 2>&1 | grep -E '(HTTP|< Server:|< Content-Type:)' | sed 's/</  /'
echo ""

# Verificar salida del contenedor hacia internet
echo "===== Verificando conectividad general a Internet ====="
curl -v --connect-timeout 5 https://google.com 2>&1 | grep -E '(HTTP|< Server:|< Content-Type:)' | sed 's/</  /'
echo ""

# Mostrar interfaces de red
echo "===== Interfaces de red ====="
ip addr show
echo ""

# Mostrar tabla de rutas
echo "===== Tabla de rutas ====="
ip route
echo ""

echo "===== Fin del diagnóstico ====="
echo "Por favor, incluye esta información al reportar problemas de conectividad."
