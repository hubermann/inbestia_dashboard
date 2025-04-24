#!/bin/bash
# Script para probar URLs directas de la API de inBestia

echo "===== Prueba de URLs directas a la API inBestia ====="
echo ""

# Lista de URLs a probar
URLS=(
  "http://localhost:8080/api/v1/info"
  "http://localhost:8080/api/v1/metrics/reconciliation"
  "http://192.168.65.254:8080/api/v1/info"
  "http://192.168.65.254:8080/api/v1/metrics/reconciliation"
  "http://api-service:8080/api/v1/info"
  "http://api-service:8080/api/v1/metrics/reconciliation"
)

# API key para autenticación
API_KEY=${INBESTIA_API_KEY:-"inbestia2025key"}

# Probar cada URL sin autenticación
echo "===== Pruebas sin autenticación ====="
for url in "${URLS[@]}"; do
  echo ""
  echo "Probando: $url"
  echo "---------------------------------"
  curl -s -o /dev/null -w "%{http_code}" "$url" > /tmp/status.txt
  STATUS=$(cat /tmp/status.txt)
  
  echo "Código de estado: $STATUS"
  
  # Si el código es diferente de 401 (no autorizado), mostrar respuesta completa
  if [ "$STATUS" != "401" ] && [ "$STATUS" != "403" ]; then
    echo "Respuesta detallada:"
    curl -v "$url" 2>&1 | grep -E '(HTTP|< Server:|< Content-Type:)' | sed 's/</  /'
  else
    echo "Requiere autenticación (esperado)"
  fi
done

echo ""
echo "===== Pruebas con autenticación ====="
for url in "${URLS[@]}"; do
  echo ""
  echo "Probando con Auth: $url"
  echo "---------------------------------"
  curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $API_KEY" "$url" > /tmp/status.txt
  STATUS=$(cat /tmp/status.txt)
  
  echo "Código de estado: $STATUS"
  
  # Si tuvo éxito, mostrar respuesta reducida
  if [ "$STATUS" = "200" ]; then
    echo "Respuesta exitosa (primeras líneas):"
    curl -s -H "Authorization: Bearer $API_KEY" "$url" | head -n 10
  else
    echo "Respuesta detallada:"
    curl -v -H "Authorization: Bearer $API_KEY" "$url" 2>&1 | grep -E '(HTTP|< Server:|< Content-Type:)' | sed 's/</  /'
  fi
done

echo ""
echo "===== Prueba de la URL sugerida ====="
URL_SUGERIDA="http://localhost:8080/api/v1/metrics/reconciliation"

echo "Probando sin autenticación: $URL_SUGERIDA"
curl -v "$URL_SUGERIDA" 2>&1 | grep -E '(HTTP|< Server:|< Content-Type:)' | sed 's/</  /'

echo ""
echo "Probando con autenticación: $URL_SUGERIDA"
curl -v -H "Authorization: Bearer $API_KEY" "$URL_SUGERIDA" 2>&1 | grep -E '(HTTP|< Server:|< Content-Type:)' | sed 's/</  /'

echo ""
echo "===== Verificación de redes en Docker ====="
echo "IP de localhost:"
getent hosts localhost || echo "No hay entrada para localhost"

echo ""
echo "Puertos en escucha:"
netstat -tulnp 2>/dev/null || ss -tulnp 2>/dev/null || echo "No se pudo obtener lista de puertos"

echo ""
echo "Ruta a 192.168.65.254:"
ip route get 192.168.65.254 2>/dev/null || echo "No se pudo determinar la ruta"

echo ""
echo "===== Fin de pruebas ====="
