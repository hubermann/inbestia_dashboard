#!/bin/bash
# Script para limpiar archivos temporales y configuraciones antiguas

echo "=== Limpiando archivos innecesarios ==="

# Archivos de configuración antiguos que ya no se necesitan
ARCHIVOS_ANTIGUOS=(
  ".env.docker"
  ".env.mock"
  ".env.direct"
  ".env.localhost"
  "docker-compose.direct.yml"
  "docker-compose.localhost.yml"
  "INSTRUCCIONES_MODO_SIMULADO.md"
  "INSTRUCCIONES_CORRECION_API_CLIENT.md"
  "SOLUCION_API_LOCALHOST.md"
  "SOLUCION_ERROR_404.md"
  "scripts/activate_mock.sh"
)

for archivo in "${ARCHIVOS_ANTIGUOS[@]}"; do
  if [ -f "$archivo" ]; then
    echo "Eliminando: $archivo"
    rm "$archivo"
  else
    echo "No encontrado: $archivo"
  fi
done

echo ""
echo "=== Limpieza completada ==="
echo "Se recomienda reiniciar los contenedores:"
echo "docker-compose down"
echo "docker-compose up -d"
