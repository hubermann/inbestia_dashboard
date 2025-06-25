# Debug del Problema RSI - Plan de Acción

## 🚨 Problema Actual
- Se ve el título "Indicadores Técnicos" pero no aparece la tarjeta del RSI
- No está claro si el problema es en el frontend o backend

## 🔧 Debug Implementado

### 1. Frontend Debug
**Archivo**: `app/javascript/pages/asset_analysis.js`

**Logs agregados**:
- `fetchIndicators()`: Logs de request y response
- `renderRSICard()`: Logs de datos recibidos y validaciones
- Card de debug temporal que muestra la estructura de datos JSON

### 2. Backend Debug  
**Archivo**: `app/controllers/debug_controller.rb`

**Nuevo endpoint**: `/debug/test_indicators`
- Prueba directamente `InbestiaApiService.get_indicators()`
- Retorna resultado completo con metadata

### 3. Scripts de Diagnóstico

#### `compile_debug.sh`
- Compila assets con logs de debug activados
- Instrucciones para probar en navegador

#### `diagnostico_rsi.sh`  
- Diagnóstico automatizado completo
- Prueba endpoints, CSRF tokens, conectividad
- Instrucciones paso a paso

#### `make_executable.sh`
- Hace todos los scripts ejecutables de una vez

## 🧪 Pasos para Debuggear

### Paso 1: Compilar con Debug
```bash
chmod +x make_executable.sh
./make_executable.sh
./compile_debug.sh
```

### Paso 2: Diagnóstico Automatizado
```bash
./diagnostico_rsi.sh
```

### Paso 3: Prueba Manual en Navegador
1. Visita: `http://localhost:3000/asset_analysis`
2. Abre DevTools → Console  
3. Busca símbolo (ej: YPF, AAPL)
4. Observa logs en consola

### Paso 4: Verificar Endpoints Backend
```bash
# Probar endpoint directo
curl http://localhost:3000/debug/test_indicators

# Probar API de indicadores
curl -X POST -H "Content-Type: application/json" \
  -d '{"symbol":"YPF","timeframe":"1h","indicators":["rsi"]}' \
  http://localhost:3000/api/v1/indicators
```

## 🔍 Qué Buscar en los Logs

### Consola del Navegador
```
✅ Debe aparecer:
- "fetchIndicators called with symbol: XXX"
- "API response: {...}"
- "renderRSICard called"
- "Setting indicatorsData to: {...}"

❌ Si no aparece:
- Verificar que se ejecute fetchIndicators()
- Verificar respuesta de API
- Verificar estructura de datos
```

### Logs de Rails
```bash
docker-compose logs -f rails | grep -i "indicators\|rsi"
```

```
✅ Debe aparecer:
- "Getting indicators for XXX with timeframe..."
- "API raw response: 200 - {...}"

❌ Si no aparece:
- Problema con llamada a InbestiaApiService
- Problema con API de inBestia externa
```

## 🐛 Posibles Problemas y Soluciones

### 1. `fetchIndicators()` no se ejecuta
**Síntoma**: No aparece log "fetchIndicators called"
**Solución**: Verificar que `analyzeAsset()` llame a `fetchIndicators()`

### 2. API responde con error
**Síntoma**: Log "API response:" muestra error
**Solución**: Verificar configuración en `.env`, probar endpoint debug

### 3. Estructura de datos incorrecta
**Síntoma**: Log muestra datos pero sin `rsi`
**Solución**: Verificar formato de respuesta de InbestiaApiService

### 4. RSI data pero no se renderiza
**Síntoma**: "renderRSICard called" pero no aparece tarjeta
**Solución**: Verificar validaciones en renderRSICard(), revisar formato RSI

### 5. CSRF Token faltante
**Síntoma**: Error 422 en network tab
**Solución**: Verificar que csrf-token esté en HTML head

## 📊 Estructura de Datos Esperada

### Respuesta API correcta:
```json
{
  "success": true,
  "symbol": "YPF",
  "timeframe": "1h",
  "indicators": {
    "rsi": [0, 65.34]
  }
}
```

### Respuesta Fallback:
```json
{
  "success": true, 
  "indicators": {
    "rsi": [0, 45.67]
  },
  "note": "Using fallback data - API not available"
}
```

## 🚀 Próximos Pasos Después del Debug

1. **Si funciona con fallback**: API externa tiene problema
2. **Si no aparece nada**: Problema en fetchIndicators() 
3. **Si aparece debug card**: Problema en renderRSICard()
4. **Si aparece RSI**: ¡Listo! Quitar debug y agregar más indicadores

Una vez identificado y solucionado el problema, remover el debug y seguir con la implementación de más indicadores técnicos.
