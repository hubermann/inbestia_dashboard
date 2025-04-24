#!/bin/bash
# Script para probar un endpoint específico de la API inBestia

if [ -z "$1" ]; then
  echo "Error: Debes especificar un endpoint a probar"
  echo "Uso: $0 <endpoint>"
  echo "Ejemplos:"
  echo "  $0 info"
  echo "  $0 metrics/reconciliation"
  echo "  $0 providers/status"
  exit 1
fi

ENDPOINT=$1
API_URL=$(grep INBESTIA_API_URL .env | cut -d '=' -f2)
API_KEY=$(grep INBESTIA_API_KEY .env | cut -d '=' -f2)

# Si no hay URL en .env, usar valor por defecto
if [ -z "$API_URL" ]; then
  API_URL="http://192.168.65.254:8080"
fi

# Si no hay API key en .env, usar valor por defecto
if [ -z "$API_KEY" ]; then
  API_KEY="inbestia2025key"
fi

echo "===== Probando endpoint: $ENDPOINT ====="
echo "URL base de API: $API_URL"
echo "API Key: ${API_KEY:0:4}...${API_KEY:(-4)}"
echo ""

# Asegurar que el endpoint no tenga / al inicio
CLEAN_ENDPOINT=$(echo $ENDPOINT | sed 's/^\///')

# Construir URL completa
FULL_URL="${API_URL}/api/v1/${CLEAN_ENDPOINT}"
echo "URL completa: $FULL_URL"
echo ""

# Prueba sin autenticación
echo "Prueba SIN autenticación:"
curl -s -o /dev/null -w "Código: %{http_code}\n" "$FULL_URL"

# Prueba con autenticación
echo ""
echo "Prueba CON autenticación:"
curl -s -o /dev/null -w "Código: %{http_code}\n" -H "Authorization: Bearer $API_KEY" "$FULL_URL"

# Prueba detallada con autenticación
echo ""
echo "Respuesta detallada (con autenticación):"
curl -s -H "Authorization: Bearer $API_KEY" "$FULL_URL" | head -n 20
echo "..."

echo ""
echo "===== Fin de la prueba ====="
