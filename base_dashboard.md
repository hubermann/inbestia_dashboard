# Estructura del Dashboard para inBestia

## Objetivos Cumplidos
1. ✅ Definir la estructura del menú principal
2. ✅ Implementar las rutas básicas en el router
3. ✅ Diseñar y desarrollar los siguientes componentes:
   - ✅ Página de Inicio/Resumen (Dashboard)
   - ✅ Análisis de Activos
   - ✅ Comparador de Activos
   - ✅ Datos Históricos
   - ✅ Indicadores Técnicos
   - ✅ Monitoreo del Sistema
   - ✅ Configuración
4. ✅ Actualizar el menú de navegación principal para que coincida con nuestra estructura

> **Nota**: El menú principal está definido en `application.js`. Cuando se actualizaron los íconos, se tuvo que sustituir algunos que no estaban disponibles en la versión instalada de Ant Design Icons.

## Menú Principal

1. **Inicio/Resumen**
2. **Análisis de Activos**
3. **Comparador de Activos**
4. **Datos Históricos**
5. **Indicadores Técnicos**
6. **Monitoreo del Sistema**
7. **Configuración**

## Contenido de cada Sección

### 1. Inicio/Resumen
Esta sección muestra una vista general del sistema y datos relevantes:

- **Widgets de estadísticas**: Métricas clave como uso de CPU, memoria y caché
- **Estado de los proveedores**: Tabla con el estado actual de los proveedores de datos (usando `/api/v1/providers/status`)
- **Gráfico resumen**: Top 5 activos con mejor puntuación
- **Mensaje de bienvenida**: Descripción general del dashboard

### 2. Análisis de Activos
Esta sección se centra en el análisis individual de activos:

- **Formulario de búsqueda**: Para ingresar el símbolo del activo, timeframe y opciones de análisis
- **Panel de resultados**:
  - Puntuación global con visualización gráfica
  - Desglose de puntuaciones (técnico, fundamental, tendencia, momento, volatilidad, volumen)
  - Operación sugerida destacada
  - Explicación textual del análisis
- **Gráfico del activo**: Espacio para mostrar el precio histórico con indicadores clave (por implementar)

Utiliza el endpoint `/api/v1/analyze`.

### 3. Comparador de Activos
Para comparar múltiples activos:

- **Selector múltiple de activos**: Permite seleccionar varios símbolos
- **Configuración de comparación**: Timeframe y opciones
- **Tabla comparativa**: 
  - Ranking de activos
  - Puntuaciones comparativas
  - Fortalezas y debilidades destacadas
- **Gráfico comparativo**: Espacio para visualizar el rendimiento relativo (por implementar)

Utiliza el endpoint `/api/v1/compare`.

### 4. Datos Históricos
Para visualizar y descargar datos históricos:

- **Selector de activo y timeframe**
- **Control de límite de registros**
- **Resumen estadístico**: Último precio, variación, máximo, mínimo
- **Vista dual**: Tabla o gráfico (gráfico por implementar)
- **Tabla de datos**: Muestra los datos en formato tabular con ordenación

Utiliza el endpoint `/api/v1/historical`.

### 5. Indicadores Técnicos
Para analizar indicadores técnicos específicos:

- **Selector de activo y timeframe**
- **Panel de selección de indicadores**: Checkboxes para los indicadores disponibles
- **Pestañas de indicadores**: Cada indicador en una pestaña separada
- **Interpretación**: Explicaciones sobre la lectura actual de cada indicador
- **Alertas**: Resalta situaciones especiales (sobrecompra, sobreventa, cruces de medias, etc.)

Utiliza el endpoint `/api/v1/indicators`.

### 6. Monitoreo del Sistema
Para administradores y supervisión técnica:

- **Panel de métricas del sistema**: Uso de CPU, memoria, conexiones a la BD
- **Estado de proveedores**: Estado detallado de cada proveedor de datos
- **Métricas de calidad de datos**: Visualización de completitud, precisión, etc.
- **Reconciliación de datos**: Estadísticas de reconciliación entre proveedores
- **Logs del sistema**: Visualización de logs recientes

Utiliza los endpoints `/api/v1/metrics/system`, `/api/v1/providers/status`, `/api/v1/metrics/data_quality` y `/api/v1/metrics/reconciliation`.

### 7. Configuración
Para ajustes del dashboard:

- **Preferencias de usuario**: Temas, intervalos de actualización, configuración de gráficos
- **Gestión de API Key**: Visualizar o regenerar la API key
- **Configuración de alertas**: Tipos de alertas y métodos de notificación
- **Símbolos favoritos**: Gestión de símbolos frecuentes

## Próximos Pasos

1. **Implementación de gráficos**: Añadir visualizaciones en las secciones de:
   - Análisis de Activos
   - Comparador de Activos
   - Datos Históricos
   - Indicadores Técnicos

2. **Integración con API real**: Reemplazar los datos simulados con llamadas a la API de inBestia

3. **Mejoras de UI/UX**:
   - Animaciones y transiciones
   - Responsividad para dispositivos móviles
   - Temas oscuro/claro
   - Gestión de errores más robusta

4. **Funcionalidades adicionales**:
   - Sistema de alertas en tiempo real
   - Exportación de datos
   - Guardado de configuraciones de análisis
   - Herramientas avanzadas de dibujo en gráficos

Ejemplo de compnentes que me gusta: https://preview.pro.ant.design/dashboard/analysis/