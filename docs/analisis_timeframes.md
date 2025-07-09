

---

## QA Checklist: Validación de Timeframes Unificados

Esta sección documenta los pasos de QA manual recomendados para validar la correcta integración y funcionamiento del sistema de timeframes unificados en inBestia Dashboard.

### 1. MultiTemporalAnalysis (React)
- [ ] El componente carga todos los timeframes definidos en la configuración centralizada (no hardcodeados).
- [ ] Cambiar el símbolo y verificar que los requests se hagan para todos los timeframes esperados.
- [ ] Los resultados de cada timeframe se muestran correctamente (sin errores de conversión).
- [ ] Probar timeframes de cada categoría (short, medium, long) y verificar análisis y visualización.
- [ ] Forzar un timeframe inválido y verificar que el sistema use el default y loguee el warning.

### 2. Selectores y formularios (Rails/React)
- [ ] Todos los selectores de timeframe muestran los labels y categorías correctos.
- [ ] Tooltips y pesos aparecen correctamente en la UI.
- [ ] Selección de timeframes en formularios de admin (cache, sync) usa los labels centralizados.

### 3. API y Backend
- [ ] El endpoint `/api/v1/timeframes/config` devuelve la configuración completa y actualizada.
- [ ] El backend acepta cualquier timeframe válido y rechaza/ajusta los inválidos.
- [ ] Los logs muestran correctamente los mapeos y validaciones de timeframes.

### 4. Consistencia
- [ ] El set de timeframes en JS coincide con el de Rails (verificar con endpoint y archivo JS).
- [ ] No hay conversiones/mapeos hardcodeados en ningún lado (solo helpers/servicio centralizado).

### 5. Tests
- [ ] Los tests unitarios de TimeframeService pasan.
- [ ] (Opcional) Tests de integración/end-to-end para MultiTemporalAnalysis y selectores.


---

## Arquitectura y Flujo de Timeframes Unificados

### Single Source of Truth
- Toda la lógica y configuración de timeframes reside en `TimeframeService` (Rails) y `config/timeframes.js` (JS).
- El backend expone la configuración vía `/api/v1/timeframes/config` para sincronización frontend-backend.

### Flujo General
1. **Frontend** importa la configuración JS o la obtiene vía API.
2. **Selectores y componentes** usan helpers para mostrar labels, categorías y pesos.
3. **Al hacer requests** (análisis, indicadores, históricos), el timeframe se valida y mapea usando los helpers.
4. **Backend** recibe el timeframe, lo valida y lo mapea a la API interna usando `TimeframeService`.
5. **Toda la lógica de cache y claves** usa el mapeo centralizado para evitar fragmentación.
6. **Cualquier cambio de timeframes** se hace en un solo lugar y se propaga a todo el sistema.

### Buenas prácticas
- Nunca hardcodear strings de timeframes en controladores, servicios, vistas o JS.
- Usar siempre los helpers y servicios centralizados.
- Validar los timeframes antes de hacer requests.
- Mantener sincronizados los sets y categorías entre backend y frontend.

### Extensión y mantenimiento
- Para agregar un nuevo timeframe, modificar `TimeframeService` y `config/timeframes.js`.
- Para nuevas categorías o sets, actualizar los hashes correspondientes y exponerlos en la API.

--- 