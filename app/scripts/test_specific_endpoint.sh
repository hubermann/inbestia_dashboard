#!/bin/bash

# Verificar que se proporcionó un endpoint
if [ -z "$1" ]; then
  echo "Uso: $0 <endpoint>"
  echo "Ejemplo: $0 analyze"
  exit 1
fi

ENDPOINT=$1
API_URL="http://host.docker.internal:8080/api/v1"
API_KEY="inbestia2025key"

echo "Probando endpoint: /api/v1/$ENDPOINT"

# Para endpoints POST
if [ "$ENDPOINT" = "analyze" ]; then
  curl -X POST \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $API_KEY" \
    -d '{"symbol":"BTC","timeframe":"daily"}' \
    "$API_URL/$ENDPOINT"
elif [ "$ENDPOINT" = "indicators" ]; then
  curl -X POST \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $API_KEY" \
    -d '{"symbol":"BTC","timeframe":"daily","indicators":["macd","rsi","bollinger"]}' \
    "$API_URL/$ENDPOINT"
else
  # Para endpoints GET
  curl -H "Authorization: Bearer $API_KEY" "$API_URL/$ENDPOINT"
fi

echo -e "\n" 