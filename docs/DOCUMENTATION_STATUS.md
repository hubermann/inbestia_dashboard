# Estado de Documentación del Proyecto

Este documento registra el estado de los archivos de documentación en el proyecto inBestia Dashboard, identificando cuáles están actualizados y cuáles son obsoletos tras la migración a la nueva arquitectura híbrida Rails + React.

## Documentación Actualizada y Relevante

Estos documentos reflejan correctamente la arquitectura actual y deben conservarse:

1. `/docs/adding_new_page.md` - Guía correcta sobre cómo añadir nuevas páginas
2. `/docs/migration_status.md` - Estado final de la migración (documento histórico útil)
3. `/app/docs/solucion_contenido_principal.md` - Solución para el layout principal
4. `/app/docs/solucion_scroll.md` - Solución para problemas de scroll
5. `/docs/OPTIMIZATIONS.md` - Estrategias de optimización (asumo que sigue siendo relevante)
6. `/docs/ejemplos_salidas_api.md` - Referencia de API (asumo que sigue siendo relevante)
7. `/docs/indicadores_tecnicos.md` - Documentación de indicadores técnicos (asumo que sigue siendo relevante)
8. `/docs/monitoreo_del_sistema.md` - Documentación de monitoreo (asumo que sigue siendo relevante)
9. `README_ARQUITECTURA.md` - Nuevo documento que explica la arquitectura actual

## Documentos Obsoletos

Estos documentos se refieren a procesos de migración ya completados o arquitecturas antiguas, y pueden eliminarse:

1. `/app/docs/ant_design_update.md` - Obsoleto - Se refiere a procesos de migración ya completados
2. `/app/docs/limpieza_tailwind.md` - Obsoleto - Ya no es relevante tras la migración
3. `/app/docs/migracion_tailwind_antd.md` - Obsoleto - Proceso ya completado
4. `/docs/migration_plan.md` - Obsoleto - Este plan ya fue ejecutado y completado
5. `/app/docs/nueva_interfaz.md` - Obsoleto - Se refiere a la interfaz anterior
6. `/app/ant_desing1.md` - Obsoleto - Guía inicial de implementación de Ant Design
7. `/app/ant_design2.md` - Obsoleto - Script de instalación en formato markdown
8. `/app/ant_design3.md` - Obsoleto - Documentación de migración
9. `/app/ant_design4.md` - Obsoleto - Documentación de migración
10. `/app/ant_design5.md` - Obsoleto - Documentación de migración
11. `/app/ant_fases.md` - Obsoleto - Plan de fases de implementación ya completado
12. `/app/implementacion_ant_design.md` - Obsoleto - Guía de implementación inicial

## Documentos que Necesitan Consolidación o Actualización

Estos documentos contienen información útil pero necesitan ser actualizados:

1. `/app/docs/personalizacion_tema_oscuro.md` - Debería actualizarse para reflejar la implementación actual del tema oscuro
2. `/app/docs/tema_oscuro_instrucciones.md` - Debería consolidarse con el documento anterior sobre temas
3. `/app/docs/solucion_marcos_tema.md` - Revisar si sigue siendo relevante para la implementación actual

## Script para Limpieza de Documentación

Puedes usar el script `cleanup_obsolete_docs.sh` para eliminar la documentación obsoleta.

## Recomendaciones

1. **Consolidar documentación de temas**: Unir los documentos `personalizacion_tema_oscuro.md` y `tema_oscuro_instrucciones.md` en un único documento actualizado.

2. **Revisar y actualizar la documentación de API**: Asegurarse de que `ejemplos_salidas_api.md` refleja las capacidades actuales del API.

3. **Mantener README_ARQUITECTURA.md actualizado**: Este es ahora el documento principal que describe la arquitectura del sistema y debe mantenerse actualizado con cualquier cambio futuro.

4. **Crear un índice de documentación**: Añadir un archivo `docs/INDEX.md` que enumere y describa todos los documentos de referencia disponibles.

## Próximos Pasos

1. Ejecutar el script de limpieza para eliminar la documentación obsoleta
2. Consolidar y actualizar la documentación sobre temas
3. Revisar y actualizar la documentación de API si es necesario
4. Crear el índice de documentación sugerido
