# inBestia API - Resumen Completo de Endpoints

## Información General

- **API Base URL**: `http://localhost:8080` (desarrollo)
- **Dashboard URL**: `http://localhost:3000` (desarrollo) 
- **Versión**: 1.0.0
- **Autenticación**: API Key (excepto endpoints marcados como "Sin autenticación")

### Métodos de Autenticación
1. **Header**: `Authorization: Bearer YOUR_API_KEY` o `Authorization: YOUR_API_KEY`
2. **Query Parameter**: `?api_key=YOUR_API_KEY`

---

# Dashboard Rails - Endpoints Frontend

## Páginas Principales

### 1. Dashboard Principal
- **URL**: `GET http://localhost:3000/`
- **Descripción**: Página principal del dashboard con métricas generales
- **Componentes**: Sistema de monitoring, gráficos en tiempo real

### 2. Análisis de Activos
- **URL**: `GET http://localhost:3000/asset_analysis`
- **Descripción**: Interfaz principal para análisis de activos financieros
- **Funcionalidades**: 
  - Búsqueda de activos
  - Análisis técnico y fundamental
  - Análisis multi-temporal con confluencia
  - Indicadores técnicos (RSI, ADX, EMA, etc.)

### 3. Debug Asset Analysis
- **URL**: `GET http://localhost:3000/asset_analysis/debug`
- **Descripción**: Endpoint de debug para troubleshooting
- **Respuesta**: Estado del controller, archivos, configuración

---

## API Endpoints del Dashboard

### Análisis y Datos

#### 1. Indicadores Técnicos (Proxy)
- **URL**: `POST http://localhost:3000/api/v1/indicators`
- **Descripción**: Proxy al backend de Rust con fallback data
- **Body**:
```json
{
  "symbol": "AAPL",
  "timeframe": "1h",
  "indicators": ["adx", "rsi", "ema"]
}
```
- **Características**:
  - Timeout agresivo (2 segundos)
  - Fallback automático a datos simulados
  - Validación de timeframes
  - Logs detallados

#### 2. Análisis de Activos (Proxy)
- **URL**: `POST http://localhost:3000/api/v1/asset_analysis/analyze`
- **Descripción**: Análisis completo de un activo
- **Body**:
```json
{
  "symbol": "AAPL",
  "timeframe": "1h",
  "include_fundamental": true
}
```
- **Respuesta**: Scores técnicos, fundamentales, operación sugerida

### Configuración

#### 3. Configuración de Timeframes
- **URL**: `GET http://localhost:3000/api/v1/timeframes/config`
- **Descripción**: Obtiene configuración estandarizada de timeframes
- **Respuesta**: Timeframes disponibles, categorías, pesos, sets multi-temporales

### Debug y Monitoring

#### 4. Test de Conectividad
- **URL**: `GET http://localhost:3000/api/v1/debug/connectivity`
- **Descripción**: Prueba conectividad con la API de Rust
- **Respuesta**: Estado de conexión, timeouts, errores

#### 5. Fallback Data
- **URL**: `GET http://localhost:3000/api/v1/debug/fallback`
- **Descripción**: Fuerza el uso de datos simulados para testing
- **Query Parameters**: `symbol`, `timeframe`, `indicators[]`

#### 6. Debug General
- **URL**: `GET http://localhost:3000/debug`
- **Descripción**: Estado general del sistema Rails

#### 7. Debug Completo
- **URL**: `GET http://localhost:3000/debug/asset_analysis`
- **Descripción**: Debug específico del asset analysis

#### 8. Test Frontend
- **URL**: `GET http://localhost:3000/debug/test_frontend`
- **Descripción**: Verifica archivos JavaScript y assets compilados

---

## Timeframes Estandarizados (Dashboard)

### Configuración Unificada
El dashboard maneja timeframes de forma estandarizada:

```ruby
# Formato Dashboard → Formato API Rust
'5m'  → 'minute5'
'15m' → 'minute15'
'1h'  → 'hour1'
'4h'  → 'hour4'
'1d'  → 'daily'
'1w'  → 'weekly'
'1M'  → 'monthly'
```

### Sets Multi-Temporales
- **Optimizado**: `['15m', '1h', '4h', '1d', '1w']` (para MultiTemporalAnalysis)
- **Completo**: `['5m', '15m', '1h', '4h', '1d', '1w', '1M']`
- **Trading**: `['5m', '15m', '1h', '4h']`
- **Inversión**: `['1d', '1w', '1M']`

---

## Funcionalidades del Dashboard

### MultiTemporalAnalysis
- **Componente**: React component en `/asset_analysis`
- **Funcionalidad**: Análisis de confluencia entre múltiples timeframes
- **Algoritmo**: 
  - Requests secuenciales (no paralelos)
  - Timeout de 2 segundos por request
  - Análisis de tendencia basado en ADX + RSI
  - Cálculo de confluencia ponderado

### Fallback System
- **Trigger**: Cuando la API de Rust no responde en 2 segundos
- **Datos**: Simulados pero realistas
- **Consistencia**: Mantiene tendencias coherentes entre indicadores

### Error Handling
- **Timeouts**: Máximo 2-3 segundos por request
- **Logs**: Detallados para debugging
- **UX**: Usuario nunca ve requests colgados
- **Fallback**: Inmediato a datos simulados

---

## Flujo de Datos

### Asset Analysis Flow
```
Usuario ingresa símbolo → 
Frontend (React) → 
Dashboard API (/api/v1/indicators) → 
Timeframe validation → 
Rust API (con timeout) → 
Fallback si timeout → 
Respuesta al usuario
```

### MultiTemporal Flow
```
Usuario abre pestaña Multi-Temporal → 
Componente React carga timeframes fijos → 
Requests secuenciales a /api/v1/indicators → 
Análisis de cada timeframe → 
Cálculo de confluencia → 
Visualización de resultados
```

---

## Scripts de Debug Disponibles

### 1. Debug Live
```bash
./debug_live.sh [logs|test|processes|files|all]
```
- Monitoreo en tiempo real de logs
- Test de endpoints
- Verificación de procesos y archivos

### 2. Test Timeout Fixes
```bash
./test_timeout_fixes.sh
```
- Verifica que los fixes de timeout funcionen
- Test de endpoints con timeouts controlados

### 3. Fix EsBuild Platform
```bash
./fix_esbuild_platform.sh
```
- Soluciona problemas de compilación de assets
- Reinstala dependencias para la plataforma correcta

---

## Endpoints Sin Autenticación

### 1. Health Check
- **URL**: `GET /health`
- **Descripción**: Verifica el estado de salud de la API
- **Respuesta**: `200 OK` con mensaje "inBestia API funcionando correctamente"

### 2. API Info
- **URL**: `GET /api/v1/info`
- **Descripción**: Devuelve información general sobre la API
- **Respuesta**: Información completa de la API, modo de datos, endpoints disponibles

### 3. Timeframes Config
- **URL**: `GET /api/v1/timeframes/config`
- **Descripción**: Obtiene configuración completa de timeframes soportados
- **Respuesta**: Lista de timeframes, aliases, categorías, proveedores soportados

---

## Endpoints con Autenticación

### Análisis y Scoring

#### 4. Análisis Individual
- **URL**: `POST /api/v1/analyze`
- **Descripción**: Analiza un activo y devuelve su puntuación
- **Body**:
```json
{
  "symbol": "AAPL",
  "timeframe": "daily",
  "include_fundamental": true
}
```
- **Respuesta**: Score técnico, fundamental, tendencias, momentum, volatilidad, volumen

#### 5. Análisis Multi-Timeframe
- **URL**: `POST /api/v1/analyze/multi-timeframe`
- **Descripción**: Analiza un activo en múltiples timeframes simultáneamente
- **Body**:
```json
{
  "symbol": "AAPL",
  "timeframes": ["hour1", "hour4", "daily"],
  "include_fundamental": true,
  "confluence_analysis": true
}
```
- **Respuesta**: Análisis por timeframe, análisis de confluence, métricas de rendimiento

#### 6. Sugerencias de Símbolos
- **URL**: `GET /api/v1/suggestions/{symbol}`
- **Descripción**: Obtiene sugerencias de símbolos similares
- **Respuesta**: Lista de símbolos sugeridos con información

### Datos Históricos

#### 7. Datos Históricos
- **URL**: `POST /api/v1/historical`
- **Descripción**: Obtiene datos históricos de un activo
- **Body**:
```json
{
  "symbol": "AAPL",
  "timeframe": "daily",
  "limit": 100
}
```
- **Respuesta**: Datos OHLCV (Open, High, Low, Close, Volume)

### Indicadores Técnicos

#### 8. Indicadores Técnicos
- **URL**: `POST /api/v1/indicators`
- **Descripción**: Calcula indicadores técnicos para un activo
- **Body**:
```json
{
  "symbol": "AAPL",
  "timeframe": "daily",
  "indicators": ["macd", "rsi", "bollinger", "sma", "ema"]
}
```
- **Respuesta**: Valores calculados de los indicadores solicitados

### Datos Fundamentales

#### 9. Datos Fundamentales
- **URL**: `GET /api/v1/fundamental/{symbol}`
- **Descripción**: Obtiene datos fundamentales para un activo
- **Query Parameters**:
  - `include_sector_specific` (bool)
  - `include_esg` (bool)
  - `reconciliation_strategy` (string)
  - `explain` (bool)
- **Respuesta**: Ratios financieros, métricas de crecimiento, valoración

#### 10. Datos Sectoriales
- **URL**: `GET /api/v1/fundamental/{symbol}/sector`
- **Descripción**: Obtiene métricas específicas del sector
- **Respuesta**: Métricas fundamentales específicas del sector

#### 11. Debug Proveedores Fundamentales
- **URL**: `GET /api/v1/fundamental/{symbol}/debug`
- **Descripción**: Información de debug sobre proveedores de datos fundamentales
- **Respuesta**: Estado de proveedores configurados

### Comparación

#### 12. Comparación de Activos
- **URL**: `POST /api/v1/compare`
- **Descripción**: Compara varios activos financieros
- **Body**:
```json
{
  "symbols": ["AAPL", "MSFT", "GOOG"],
  "timeframe": "daily",
  "include_fundamental": true
}
```
- **Respuesta**: Comparación de puntuaciones y análisis

---

## Endpoints de Monitoreo y Métricas

### 13. Métricas de Rendimiento
- **URL**: `GET /api/v1/metrics/performance`
- **Descripción**: Métricas detalladas del rendimiento del sistema
- **Respuesta**: Estadísticas de caché, rate limiting, análisis multi-timeframe

### 14. Estado de Proveedores
- **URL**: `GET /api/v1/providers/status`
- **Descripción**: Obtiene el estado de los proveedores de datos
- **Respuesta**: Estado de cada proveedor configurado

### 15. Métricas del Sistema
- **URL**: `GET /api/v1/metrics/system`
- **Descripción**: Obtiene métricas generales del sistema
- **Respuesta**: Métricas de uso, rendimiento, estado

### 16. Métricas de Reconciliación
- **URL**: `GET /api/v1/metrics/reconciliation`
- **Descripción**: Obtiene métricas sobre la reconciliación de datos
- **Respuesta**: Estadísticas de reconciliación entre proveedores

### 17. Métricas de Calidad de Datos
- **URL**: `GET /api/v1/metrics/data_quality`
- **Descripción**: Obtiene métricas sobre la calidad de los datos
- **Respuesta**: Indicadores de calidad, gaps, consistencia

---

## Timeframes Soportados

### Categorías
- **Short Term**: `1m`, `5m`, `15m`, `30m`
- **Medium Term**: `1h`, `4h`
- **Long Term**: `1d`, `1w`, `1mo`

### Aliases Comunes
- `1m` = `1min`, `minute`, `1minute`
- `1h` = `1hour`, `hourly`
- `1d` = `1day`, `daily`, `day`
- `1w` = `1week`, `weekly`, `week`
- `1mo` = `1month`, `monthly`, `month`

---

## Indicadores Técnicos Disponibles

- **MACD**: Moving Average Convergence Divergence
- **RSI**: Relative Strength Index
- **Bollinger Bands**: Bandas de Bollinger
- **SMA**: Simple Moving Average
- **EMA**: Exponential Moving Average
- **ADX**: Average Directional Index
- **Stochastic**: Oscilador Estocástico
- **ATR**: Average True Range
- **CCI**: Commodity Channel Index
- **OBV**: On-Balance Volume
- **Accumulation/Distribution**: Acumulación/Distribución

---

## Estrategias de Reconciliación

- **weighted**: Promedio ponderado por confiabilidad
- **most_reliable**: Usar el proveedor más confiable
- **median**: Usar la mediana de todos los valores

---

## Códigos de Error Comunes

- **400**: Error en la solicitud (parámetros inválidos)
- **401**: No autorizado (API key faltante o inválida)
- **404**: Recurso no encontrado
- **500**: Error interno del servidor

---

## Ejemplos de Uso para el Dashboard

### Obtener Configuración Inicial
```bash
# Sin autenticación
curl http://localhost:8080/api/v1/info
curl http://localhost:8080/api/v1/timeframes/config
```

### Análisis Básico
```bash
# Con autenticación
curl -X POST http://localhost:8080/api/v1/analyze \
  -H "Authorization: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"symbol": "AAPL", "timeframe": "daily"}'
```

### Datos Históricos
```bash
curl -X POST http://localhost:8080/api/v1/historical \
  -H "Authorization: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"symbol": "AAPL", "timeframe": "daily", "limit": 100}'
```

### Análisis Multi-Timeframe
```bash
curl -X POST http://localhost:8080/api/v1/analyze/multi-timeframe \
  -H "Authorization: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"symbol": "AAPL", "timeframes": ["1h", "4h", "1d"], "include_fundamental": true}'
```

---

## Notas Importantes

1. **Rate Limiting**: La API implementa rate limiting automático para proteger APIs externas
2. **Caché**: Los análisis multi-timeframe utilizan caché inteligente para optimizar rendimiento
3. **Concurrencia**: El análisis multi-timeframe procesa timeframes en paralelo
4. **Validación**: Todos los endpoints validan parámetros y devuelven errores claros
5. **Documentación**: La API incluye documentación OpenAPI en `/docs` (sin autenticación)

---

## Troubleshooting y Debug

### Problema Actual: Asset Analysis No Carga

Si `http://localhost:3000/asset_analysis` no funciona, usar estos endpoints para diagnosticar:

#### 1. Verificar Estado General
```bash
# Test básico del servidor
curl http://localhost:3000/debug

# Debug específico de asset analysis
curl http://localhost:3000/asset_analysis/debug

# Estado de archivos JavaScript
curl http://localhost:3000/debug/test_frontend
```

#### 2. Test de Endpoints API
```bash
# Test rápido de indicadores (debe responder en < 3 segundos)
curl -X POST http://localhost:3000/api/v1/indicators \
  -H "Content-Type: application/json" \
  -d '{"symbol":"TEST","timeframe":"1h","indicators":["rsi"]}'

# Test de conectividad con Rust API
curl http://localhost:3000/api/v1/debug/connectivity

# Forzar datos de fallback
curl "http://localhost:3000/api/v1/debug/fallback?symbol=TEST&timeframe=1h"
```

#### 3. Verificar Assets JavaScript
```bash
# Verificar que los assets existan
ls -la public/assets/asset_analysis.js
ls -la app/javascript/pages/asset_analysis.js

# Recompilar si no existen
npm run build
```

#### 4. Monitoreo en Tiempo Real
```bash
# Monitorear logs mientras cargas la página
./debug_live.sh logs

# En otra terminal, cargar la página
curl http://localhost:3000/asset_analysis
```

### Pasos de Resolución

1. **Verificar Servidor Rails**:
   ```bash
   # Verificar que esté corriendo
   ps aux | grep "rails server"
   lsof -i :3000
   ```

2. **Compilar Assets**:
   ```bash
   # Si esbuild falla por plataforma
   ./fix_esbuild_platform.sh
   
   # Compilación manual
   npm run build
   ```

3. **Test Completo**:
   ```bash
   # Diagnóstico completo + monitoreo
   ./debug_live.sh all
   ```

4. **Verificar en Navegador**:
   - Abrir `http://localhost:3000/asset_analysis`
   - F12 → Console: buscar errores JavaScript
   - F12 → Network: verificar que `asset_analysis.js` se cargue
   - Si no carga, ir a `http://localhost:3000/asset_analysis/debug`

### Respuestas Esperadas

#### Endpoint Funcionando Correctamente
```json
{
  "success": true,
  "symbol": "TEST",
  "timeframe": "1h",
  "indicators": {
    "rsi": [0, 65.23],
    "adx": {
      "adx": [25.4, 26.1, 27.3],
      "plus_di": [22.1, 23.5, 24.2],
      "minus_di": [18.3, 17.9, 16.8]
    }
  },
  "source": "fallback",
  "timestamp": "2025-01-09T..."
}
```

#### Debug Asset Analysis
```json
{
  "controller_status": "AssetAnalysisController working",
  "files_status": {
    "view_exists": true,
    "js_exists": true,
    "compiled_js_exists": true
  },
  "api_config": {
    "inbestia_url": "http://host.docker.internal:8080",
    "timeout": 5
  }
}
```

### Problemas Comunes y Soluciones

| Problema | Síntoma | Solución |
|----------|-----------|------------|
| Assets no compilados | JS no carga en navegador | `npm run build` |
| EsBuild platform error | Error en compilación | `./fix_esbuild_platform.sh` |
| Timeouts en API | Requests cuelgan | Ya corregido - usar fallback |
| Controller no responde | 500 error | Verificar logs con `./debug_live.sh` |
| Vista no renderiza | Página en blanco | Verificar `asset_analysis/index.html.erb` |

---

## Para el Proyecto Dashboard

Este resumen proporciona toda la información necesaria para que el dashboard Rails pueda:

1. **Configurar timeframes** usando `/api/v1/timeframes/config`
2. **Obtener datos históricos** para gráficos
3. **Realizar análisis técnico** con indicadores
4. **Obtener datos fundamentales** para análisis completo
5. **Comparar activos** para decisiones de inversión
6. **Monitorear rendimiento** del sistema
7. **Manejar errores** apropiadamente

Los endpoints están diseñados para ser consumidos fácilmente desde aplicaciones web y proporcionan respuestas JSON estructuradas.