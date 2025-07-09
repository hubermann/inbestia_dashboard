#!/bin/bash

# =============================================================================
# inBestia Dashboard - Scripts de Ayuda
# =============================================================================

echo "============================================================================="
echo "🛠️  inBestia Dashboard - Scripts Disponibles"
echo "============================================================================="
echo ""

echo "🚀 SCRIPTS DE REINICIO:"
echo "  ./restart_complete.sh     - Reinicio completo (recomendado)"
echo "  ./restart_quick.sh        - Reinicio rápido (solo servidor)"
echo ""

echo "🔧 SCRIPTS DE DEBUG:"
echo "  ./debug_live.sh [logs|test|processes|files|all]"
echo "  ./debug_asset_analysis.sh"
echo "  ./debug_detailed.sh"
echo ""

echo "🛠️  SCRIPTS DE FIX:"
echo "  ./fix_esbuild_platform.sh"
echo "  ./fix_asset_analysis.sh"
echo "  ./fix_lateral_problem.sh"
echo "  ./fix_trends_debug.sh"
echo ""

echo "🧪 SCRIPTS DE TEST:"
echo "  ./test_timeout_fixes.sh"
echo "  ./test_timeout_fix.sh"
echo "  ./verify_fix.sh"
echo "  ./diagnose_api.sh"
echo ""

echo "📦 SCRIPTS DE BUILD:"
echo "  ./build_assets.sh"
echo "  npm run build"
echo ""

echo "🧹 SCRIPTS DE LIMPIEZA:"
echo "  ./cleanup_project.sh"
echo "  ./cleanup.sh"
echo ""

echo "============================================================================="
echo "📋 USO RECOMENDADO:"
echo ""

echo "1️⃣  PRIMERA VEZ O PROBLEMAS GRAVES:"
echo "   ./restart_complete.sh --clean-node"
echo ""

echo "2️⃣  REINICIO NORMAL (después de cambios):"
echo "   ./restart_complete.sh"
echo ""

echo "3️⃣  REINICIO RÁPIDO (solo código):"
echo "   ./restart_quick.sh"
echo ""

echo "4️⃣  DEBUG SI ALGO NO FUNCIONA:"
echo "   ./debug_live.sh all"
echo ""

echo "5️⃣  VERIFICAR QUE TODO FUNCIONE:"
echo "   curl http://localhost:3000/asset_analysis"
echo ""

echo "============================================================================="
echo "🎯 COMANDOS MANUALES ÚTILES:"
echo ""

echo "• Detener servidor:"
echo "  pkill -f 'rails server'"
echo ""

echo "• Ver logs en tiempo real:"
echo "  tail -f log/development.log"
echo ""

echo "• Verificar puerto 3000:"
echo "  lsof -i :3000"
echo ""

echo "• Recompilar assets:"
echo "  npm run build"
echo ""

echo "• Consola Rails:"
echo "  bin/rails console"
echo ""

echo "============================================================================="
echo "📝 NOTAS IMPORTANTES:"
echo ""

echo "• Los datos mostrados son simulados para demostración"
echo "• La API externa está en modo fallback"
echo "• Revisa la consola del navegador para logs detallados"
echo "• Si algo no funciona, usa ./debug_live.sh all"
echo ""

echo "=============================================================================" 