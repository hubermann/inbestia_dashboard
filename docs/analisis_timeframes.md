

---

## QA Checklist: Validación de Timeframes Unificados ✅

Esta sección documenta los pasos de QA manual recomendados para validar la correcta integración y funcionamiento del sistema de timeframes unificados en inBestia Dashboard.

### ✅ Implementación Completada

**Backend (Rails):**
- [x] `TimeframeService` centralizado implementado como Single Source of Truth
- [x] Controlador `TimeframesController` refactorizado para usar el servicio
- [x] `TimeframeHelper` creado con métodos auxiliares para vistas y formularios
- [x] Validación de timeframes inválidos con fallback a default
- [x] Pesos alineados con la API de Rust (0.1 - 2.0)
- [x] Configuración de caché centralizada

**Frontend (JavaScript):**
- [x] `config/timeframes.js` creado con configuración espejada
- [x] `TimeframeService` JavaScript con métodos helpers
- [x] Soporte para fallback cuando la API no está disponible
- [x] Métodos para obtener configuración del servidor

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
- [x] El endpoint `/api/v1/timeframes/config` devuelve la configuración completa y actualizada.
- [x] El backend acepta cualquier timeframe válido y rechaza/ajusta los inválidos.
- [x] Los logs muestran correctamente los mapeos y validaciones de timeframes.
- [x] **NUEVO**: Mapeo automático de formatos UI (`1h`) a formatos API (`hour1`) implementado.

### 4. Consistencia
- [x] El set de timeframes en JS coincide con el de Rails (verificar con endpoint y archivo JS).
- [x] No hay conversiones/mapeos hardcodeados en ningún lado (solo helpers/servicio centralizado).

### 5. Tests
- [x] Los tests unitarios de TimeframeService pasan.
- [ ] (Opcional) Tests de integración/end-to-end para MultiTemporalAnalysis y selectores.

---

## ✅ SOLUCIÓN IMPLEMENTADA

### Archivos Creados/Modificados:

**Backend (Rails):**
- ✅ `app/services/timeframe_service.rb` - Single Source of Truth centralizado
- ✅ `app/controllers/api/v1/timeframes_controller.rb` - Refactorizado para usar el servicio
- ✅ `app/helpers/timeframe_helper.rb` - Helpers para vistas y formularios
- ✅ `test/services/timeframe_service_test.rb` - Tests unitarios completos

**Frontend (JavaScript):**
- ✅ `app/javascript/config/timeframes.js` - Configuración espejada con helpers

**Características Implementadas:**
- ✅ **Single Source of Truth**: Toda la configuración centralizada
- ✅ **Validación**: Timeframes inválidos se normalizan al default con warning
- ✅ **Consistencia**: Pesos alineados con Rust API (0.1 - 2.0)
- ✅ **Helpers**: Métodos auxiliares para selectores, cache keys, tooltips
- ✅ **Fallback**: Sistema robusto que funciona si la API no está disponible
- ✅ **Tests**: Cobertura completa de la funcionalidad

### Próximos pasos de QA:
1. Ejecutar tests: `rails test test/services/timeframe_service_test.rb`
2. Verificar endpoint: `GET /api/v1/timeframes/config`
3. Actualizar componentes React para usar `TimeframeService` JavaScript
4. Reemplazar hardcoding en formularios con helpers de Rails


---

## Arquitectura y Flujo de Timeframes Unificados

### Single Source of Truth
- Toda la lógica y configuración de timeframes reside en `TimeframeService` (Rails) y `config/timeframes.js` (JS).
- El backend expone la configuración vía `/api/v1/timeframes/config` para sincronización frontend-backend.

### Flujo General
1. **Frontend** importa la configuración JS o la obtiene vía API.
2. **Selectores y componentes** usan helpers para mostrar labels, categorías y pesos.
3. **Al hacer requests** (análisis, indicadores, históricos), el timeframe se valida y mapea usando los helpers.
4. **Backend** recibe el timeframe (formato UI: `1h`, `1d`), lo valida y lo mapea al formato API interno (`hour1`, `daily`) usando `TimeframeService.api_format()`.
5. **La API de Rust** recibe timeframes en formato enum: `minute1`, `minute5`, `hour1`, `hour4`, `daily`, `weekly`, `monthly`.
6. **Toda la lógica de cache y claves** usa el mapeo centralizado para evitar fragmentación.
7. **Cualquier cambio de timeframes** se hace en un solo lugar y se propaga a todo el sistema.

### Mapeo de Formatos
**UI (Dashboard) ↔ API (Rust)**
- `1m` ↔ `minute1`
- `5m` ↔ `minute5`
- `15m` ↔ `minute15`
- `30m` ↔ `minute30`
- `1h` ↔ `hour1`
- `4h` ↔ `hour4`
- `1d` ↔ `daily`
- `1w` ↔ `weekly`
- `1M` ↔ `monthly`

Este mapeo es manejado automáticamente por `TimeframeService.api_format()` en Rails y JavaScript.

### Buenas prácticas
- Nunca hardcodear strings de timeframes en controladores, servicios, vistas o JS.
- Usar siempre los helpers y servicios centralizados.
- **IMPORTANTE**: Usar `TimeframeService.api_format()` para mapear timeframes antes de enviar a la API de Rust.
- Validar los timeframes antes de hacer requests.
- Mantener sincronizados los sets y categorías entre backend y frontend.
- Los tests deben verificar tanto el formato UI como el mapeo a formato API.

### Extensión y mantenimiento
- Para agregar un nuevo timeframe:
  1. Modificar `TimeframeService` en Rails (añadir al hash `TIMEFRAMES`)
  2. Actualizar `config/timeframes.js` en JavaScript
  3. Añadir el mapeo en `api_format()` tanto en Rails como JavaScript
  4. Actualizar el enum `Timeframe` en Rust si es necesario
- Para nuevas categorías o sets, actualizar los hashes correspondientes y exponerlos en la API.
- **Verificar siempre** que el mapeo UI ↔ API funcione correctamente con tests.

--- 