#!/bin/bash

echo "🧹 Limpiando archivos temporales e innecesarios..."

cd /Users/gabrielhubermann/Development/inbestia_dashboard

# Archivos de debug y documentación temporal (INNECESARIOS)
echo "📄 Moviendo archivos de debug y documentación temporal..."
mkdir -p temp_files_to_delete

# Archivos de debug RSI (ya no necesarios)
mv DEBUG_PLAN_RSI.md temp_files_to_delete/ 2>/dev/null
mv IMPLEMENTACION_RSI.md temp_files_to_delete/ 2>/dev/null
mv SOLUCION_FINAL_RSI.md temp_files_to_delete/ 2>/dev/null
mv diagnostico_rsi.sh temp_files_to_delete/ 2>/dev/null
mv verificar_rsi.sh temp_files_to_delete/ 2>/dev/null

# Scripts de compilación temporales (redundantes)
mv compile_debug.sh temp_files_to_delete/ 2>/dev/null
mv compile_debug_v2.sh temp_files_to_delete/ 2>/dev/null
mv compile_final.sh temp_files_to_delete/ 2>/dev/null
mv compile_multitemporal.sh temp_files_to_delete/ 2>/dev/null
mv fix_and_compile.sh temp_files_to_delete/ 2>/dev/null

# Scripts de cleanup redundantes
mv cleanup_obsolete_docs.sh temp_files_to_delete/ 2>/dev/null
mv cleanup_obsolete_files.sh temp_files_to_delete/ 2>/dev/null
mv make_executable.sh temp_files_to_delete/ 2>/dev/null
mv make_executable_v2.sh temp_files_to_delete/ 2>/dev/null

# Documentación temporal
mv ant_fases.md temp_files_to_delete/ 2>/dev/null
mv base_dashboard.md temp_files_to_delete/ 2>/dev/null
mv implementacion_pages.md temp_files_to_delete/ 2>/dev/null
mv problema_layout.md temp_files_to_delete/ 2>/dev/null
mv readme_componentes.md temp_files_to_delete/ 2>/dev/null
mv resultado_pruebas.yaml temp_files_to_delete/ 2>/dev/null

echo "✅ Archivos temporales movidos a: temp_files_to_delete/"
echo ""

# Mostrar qué archivos quedan como importantes
echo "📋 Documentación IMPORTANTE que se mantiene:"
echo "   ✅ README.md - Documentación principal"
echo "   ✅ README_ARQUITECTURA.md - Arquitectura del sistema"
echo "   ✅ GUIA_AGREGAR_INDICADORES.md - Guía para agregar indicadores"
echo "   ✅ api_readme.md - Documentación de la API"
echo ""

echo "🗂️ Archivos de proyecto IMPORTANTES:"
echo "   ✅ package.json - Dependencias"
echo "   ✅ esbuild.config.js - Configuración de build"
echo "   ✅ tailwind.config.js - Configuración de estilos"
echo "   ✅ build_assets.sh - Script de build principal"
echo ""

echo "🔧 Para eliminar definitivamente los archivos temporales:"
echo "   rm -rf temp_files_to_delete/"
echo ""
echo "✨ ¡Limpieza completada!"
