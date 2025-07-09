**Problema a Solucionar: Fragmentación de Timeframes en Ecosistema inBestia**

## **El Problema**

El ecosistema inBestia (4 proyectos: inBestia API, Dashboard, inBestia_ML, Macarena) maneja timeframes de forma **fragmentada e inconsistente**:

- **inBestia (Rust)**: `Timeframe::Hour1`, `Timeframe::Daily` (enum)
- **Dashboard (Rails)**: `"1h"`, `"4h"`, `"1d"` (strings) + conversiones hardcodeadas
- **inBestia_ML (Rust)**: Parseo custom de timeframes
- **Macarena (Python)**: Sin estándar definido

## **Síntomas Actuales**

1. **Dashboard MultiTemporalAnalysis fallando**: Solo funciona 5min, otros timeframes no cargan datos
2. **Conversiones duplicadas**: Cada servicio mapea timeframes diferente
3. **Cache fragmentado**: Keys inconsistentes reducen eficiencia
4. **Debugging complejo**: Formatos diferentes entre servicios
5. **Desarrollo lento**: Cada cambio requiere updates en múltiples lugares

## **Impacto en Performance**

- 40-60% más requests de los necesarios por conversiones
- Cache hit rate bajo por keys inconsistentes
- CPU waste en parsing/validación repetitiva
- Memory waste por múltiples representaciones

## **Objetivo**

Crear **estándar unificado de timeframes** con:

- Single source of truth (inBestia Rust core)
- Configuración exportable a otros lenguajes
- Eliminación de conversiones duplicadas
- Cache keys consistentes
- Multi-temporal analysis optimizado

## **Resultado Esperado**

- Fix inmediato del MultiTemporalAnalysis en Dashboard
- 50-70% reducción en cache memory usage
- Desarrollo más rápido (no más mapeos manuales)
- Base sólida para features multi-temporales futuras

**Contexto**: Sistema de análisis financiero que necesita analizar múltiples timeframes simultáneamente para generar señales de trading precisas.

---
# Plan de Tareas Detallado por Proyecto


## 🦀 **INBESTIA (Rust API Core)**

### **Fase 1: Standardización Interna (Semana 1)**

**Tarea 1.1: Auditar manejo actual de timeframes**

- Revisar todos los archivos que usan `Timeframe` enum
- Documentar dónde se hacen conversiones de string a enum
- Identificar inconsistencias en parsing/validation
- Crear lista de todos los aliases/formatos soportados actualmente

**Tarea 1.2: Consolidar parsing de timeframes**

- Centralizar toda la lógica de parsing en `domain/timeframes/mod.rs`
- Agregar todos los aliases comunes (`1h`, `hour1`, `1hour`, etc.)
- Crear tests exhaustivos para todos los formatos de entrada
- Asegurar que FromStr sea robusto y consistente

**Tarea 1.3: Agregar metadata a timeframes**

- Extender `Timeframe` enum con métodos para duración en segundos
- Agregar método para obtener "peso" de cada timeframe (para confluence)
- Agregar categorización (short_term, medium_term, long_term)
- Crear método para obtener timeframes relacionados/recomendados

### **Fase 2: API de Configuración (Semana 2)**

**Tarea 2.1: Endpoint de configuración temporal**

- Crear nuevo endpoint `/api/v1/timeframes/config`
- Retornar JSON con toda la configuración de timeframes disponibles
- Incluir: aliases, durations, weights, categories, display_names
- Agregar documentación OpenAPI para el endpoint

**Tarea 2.2: Validación mejorada en endpoints existentes**

- Mejorar mensajes de error cuando timeframe es inválido
- Retornar sugerencias de timeframes válidos en errores 400
- Agregar logging detallado de conversiones de timeframe
- Crear métricas para timeframes más usados

**Tarea 2.3: Optimización de multi-timeframe requests**

- Analizar si endpoints actuales pueden recibir array de timeframes
- Evaluar viabilidad de batch requests para múltiples timeframes
- Documentar limitaciones actuales de concurrencia
- Proponer mejoras para requests paralelos

### **Fase 3: Exportación de Schema (Semana 3)**

**Tarea 3.1: Generador de schema JSON**

- Crear función que exporte configuración completa como JSON
- Incluir todos los metadatos necesarios para otros servicios
- Versionar el schema para compatibility tracking
- Agregar script/comando para regenerar schema

**Tarea 3.2: Validación de consistency**

- Crear tests que validen que todos los timeframes tienen metadata completa
- Verificar que no hay aliases duplicados
- Test de round-trip: string → enum → string = original
- Benchmarks de performance para conversiones

---

## 🚀 **INBESTIA_DASHBOARD (Rails)**

### **Fase 1: Centralización Inmediata (Semana 1)**

**Tarea 1.1: Crear TimeframeService**

- Extraer todos los mapeos hardcodeados a un servicio centralizado
- Centralizar TODA la lógica de conversión de timeframes
- Crear constantes para multi-temporal sets por categoría
- Mover lógica desde InbestiaApiService a TimeframeService

**Tarea 1.2: Auditar usos actuales de timeframes**

- Buscar TODOS los lugares donde se usan strings de timeframes
- Identificar controladores, servicios, vistas que hacen conversiones
- Documentar flujo actual: Frontend → Controller → API Service → inBestia
- Crear lista de inconsistencias encontradas

**Tarea 1.3: Fix inmediato del MultiTemporalAnalysis**

- Reemplazar timeframes hardcodeados con configuración de TimeframeService
- Centralizar lógica de selección de timeframes para análisis
- Mejorar logging de requests fallidos por timeframe
- Agregar validación antes de hacer requests a API

### **Fase 2: Mejora del Frontend (Semana 2)**

**Tarea 2.1: Configuración centralizada en JavaScript**

- Crear constante TIMEFRAME_CONFIG en JavaScript
- Mover lógica hardcodeada del componente React a configuración
- Sincronizar configuración JS con TimeframeService de Rails
- Crear helper functions para conversiones en frontend

**Tarea 2.2: Mejorar UX de selección de timeframes**

- Agrupar timeframes por categoría en selectores
- Agregar tooltips con información de duración
- Mostrar "peso" o importancia de cada timeframe en UI
- Agregar indicadores visuales para timeframes recomendados

**Tarea 2.3: Optimización de requests**

- Implementar batching inteligente de requests por timeframe
- Agregar cache local para evitar re-requests innecesarios
- Mejorar manejo de errores por timeframe individual
- Agregar retry logic para requests fallidos

### **Fase 3: Integración con Schema (Semana 3-4)**

**Tarea 3.1: Consumir configuración desde inBestia**

- Crear job/task que fetch configuración desde `/api/v1/timeframes/config`
- Almacenar configuración en Redis/cache para acceso rápido
- Crear fallback a configuración local si API no disponible
- Agregar monitoring de sincronización de configuración

**Tarea 3.2: Migrar a configuración dinámica**

- Reemplazar constantes hardcodeadas con configuración dinámica
- Actualizar TimeframeService para usar configuración de inBestia
- Agregar validación de que configuración local matches API
- Crear tests de integración para consistency

**Tarea 3.3: Mejoras de performance**

- Implementar caching inteligente usando timeframe weights
- Optimizar cache keys para evitar fragmentación
- Agregar métricas de cache hit/miss por timeframe
- Implementar cache warming para timeframes populares
