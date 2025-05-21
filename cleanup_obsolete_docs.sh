#!/bin/bash
# Script para eliminar documentación obsoleta

echo "Eliminando documentación obsoleta..."

# Documentos obsoletos en app/docs
rm -f app/docs/ant_design_update.md
rm -f app/docs/limpieza_tailwind.md
rm -f app/docs/migracion_tailwind_antd.md
rm -f app/docs/nueva_interfaz.md

# Documentos de migración en app/
rm -f app/ant_desing1.md
rm -f app/ant_design2.md
rm -f app/ant_design3.md
rm -f app/ant_design4.md
rm -f app/ant_design5.md
rm -f app/ant_fases.md
rm -f app/implementacion_ant_design.md

# Documentos obsoletos en docs
rm -f docs/migration_plan.md

echo "Documentación obsoleta eliminada."
