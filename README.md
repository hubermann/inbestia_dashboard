# inBestia Dashboard

Panel de administración y monitoreo para el sistema multi-proveedor inBestia.

## Descripción

inBestia Dashboard es una aplicación web construida con Ruby on Rails que proporciona una interfaz visual para monitorear y administrar el sistema multi-proveedor de inBestia. El dashboard permite visualizar métricas, estado de los proveedores, calidad de datos, y ofrece herramientas de análisis financiero y administración del sistema.

## Estado Actual del Desarrollo

Este dashboard está en fase de desarrollo activo:

- **Autenticación API**: El dashboard utiliza autenticación por API key para conectarse con el backend de inBestia.
- **Datos simulados**: Para desarrollo, es posible usar datos simulados (mocks) activando la opción `USE_MOCK_API=true` en el archivo `.env`.
- **API Client**: La clase `ApiClient` está preparada para comunicarse con inBestia API utilizando la API key configurada.
- **Vistas y controladores**: La estructura principal está implementada, pero algunas secciones pueden requerir mejoras o correcciones.

### Para desarrollo futuro:
- Implementar más funcionalidades de conexión real con la API de inBestia
- Completar la funcionalidad de todas las secciones
- Añadir tests exhaustivos

## Requisitos previos

- Ruby 3.2.2
- Rails 7.1.5+
- PostgreSQL 
- Node.js 
- Yarn
- Docker y Docker Compose (opcional, para desarrollo)

## Instalación

### Configuración local

1. Clonar el repositorio:
```bash
git clone https://github.com/yourusername/inbestia_dashboard.git
cd inbestia_dashboard
```

2. Instalar dependencias:
```bash
bundle install
yarn install
```

3. Configurar la base de datos:
```bash
cp .env.example .env  # Editar con tus credenciales
rails db:create
rails db:migrate
rails db:seed  # Opcional, para datos de prueba
```

4. Compilar los assets:
```bash
yarn build
yarn build:css
```

5. Iniciar el servidor:
```bash
bin/dev  # Utiliza Procfile.dev para iniciar todas las dependencias
```

### Usando Docker

1. Construir e iniciar los contenedores:
```bash
docker-compose up --build
```

2. En otra terminal, configurar la base de datos:
```bash
docker-compose exec rails rails db:create db:migrate db:seed
```

## Conexión con la API de inBestia

### Configuración correcta

La conexión con la API de inBestia requiere una configuración específica para funcionar correctamente:

1. **URL de la API**: La URL base debe configurarse **sin** incluir `/api/v1` al final:
   ```
   # Correcto
   INBESTIA_API_URL=http://192.168.65.254:8080
   
   # Incorrecto
   INBESTIA_API_URL=http://192.168.65.254:8080/api/v1
   ```
   
   El cliente API añade automáticamente `/api/v1` a las peticiones.

2. **API Key**: Es necesario configurar la API key correcta:
   ```
   INBESTIA_API_KEY=inbestia2025key
   ```

3. **Modo simulado**: Para pruebas sin conexión a la API:
   ```
   USE_MOCK_API=true  # Usar datos simulados
   USE_MOCK_API=false # Conectarse a la API real
   ```

### Resolución de problemas de conexión

Si experimentas errores 404 al conectar con la API:

1. **Verifica la URL base**: Asegúrate de que INBESTIA_API_URL esté configurado sin `/api/v1`.

2. **Comprueba la conectividad**: Ejecuta este comando desde el contenedor:
   ```bash
   docker-compose exec rails curl -v http://192.168.65.254:8080/api/v1/info
   ```

3. **Revisa los logs**: Los logs de Rails muestran detalles de la URL exacta usada para cada petición.

4. **Reinicia después de cambios**: Si haces cambios en la configuración:
   ```bash
   docker-compose down
   docker-compose up -d
   ```

## Estructura del proyecto

- `app/` - Código principal de la aplicación
  - `assets/` - JavaScript, CSS e imágenes
  - `controllers/` - Controladores de la aplicación
  - `models/` - Modelos de datos
  - `views/` - Vistas y templates
  - `services/` - Servicios para lógica de negocio (incluye ApiClient)
  - `components/` - ViewComponents
- `config/` - Configuraciones de la aplicación
- `db/` - Migraciones y seeds
- `lib/` - Bibliotecas y tareas personalizadas
- `scripts/` - Scripts de utilidad para diagnóstico

## Convenciones de Rutas y Controladores

Este proyecto utiliza un patrón específico para sus rutas y controladores:

### Recursos Singulares

- La aplicación utiliza principalmente recursos singulares (`resource`) en vez de plurales (`resources`).
- Los controladores están nombrados en singular (por ejemplo: `SystemController`, no `SystemsController`).
- En las rutas, se especifica explícitamente el controlador usando `controller: 'nombre_singular'`.

```ruby
# Ejemplo de definición de rutas en este proyecto
resource :system, controller: 'system', only: [:show] do
  collection do
    get :health
    get :api_limits
  end
end
```

### Helpers de Rutas

Al trabajar con este proyecto, es importante usar los helpers de ruta correctos:

- Para acciones de colección en recursos singulares: `accion_recurso_path` (sin "_index")
  Ejemplo: `comparison_data_quality_path`, no `comparison_data_quality_index_path`

- Para más información sobre las rutas disponibles, ejecuta `rails routes` en la consola.

## Principales características

### Dashboard principal
Accede a la vista general del sistema desde la página principal o usando la ruta `/dashboard`.

### Estado del sistema
Monitorea el estado de los proveedores, límites de API y métricas de latencia en `/system`.

### Análisis de calidad de datos
Revisa la calidad de los datos y discrepancias entre proveedores en `/data_quality`.

### Monitoreo en tiempo real
Observa la actividad reciente y alertas del sistema en `/monitoring`.

### Análisis financiero
Analiza puntuaciones y comparativas de activos en `/financial`.

### Analíticas
Accede a estadísticas históricas y rendimiento en `/analytics`.

## Configuración de desarrollo

### Compilación de assets

Este proyecto utiliza:
- Tailwind CSS para los estilos
- esbuild para JavaScript

Para compilar los assets:
```bash
# Compilar JavaScript
yarn build

# Compilar CSS
yarn build:css
```

Para modo watch durante desarrollo:
```bash
bin/dev
```

### Scripts de diagnóstico

El proyecto incluye scripts útiles para diagnosticar problemas:

```bash
# Probar conectividad con la API
docker-compose exec rails ruby /app/scripts/test_connectivity.rb

# Probar endpoints específicos
docker-compose exec rails bash /app/scripts/test_specific_endpoint.sh info
docker-compose exec rails bash /app/scripts/test_specific_endpoint.sh metrics/reconciliation
```

## Trabajando con Docker

### Comandos Docker útiles

#### Iniciar los contenedores
```bash
docker-compose up -d
```

#### Compilar CSS después de cambios en Tailwind
```bash
docker-compose exec rails yarn build:css
```

#### Ejecutar comandos Rails dentro del contenedor
```bash
docker-compose exec rails rails console
docker-compose exec rails rails db:migrate
```

#### Ver logs de la aplicación
```bash
docker-compose logs -f rails
```

#### Detener los contenedores
```bash
# Detener sin eliminar los contenedores
docker-compose stop

# Detener y eliminar los contenedores (preserva los volúmenes)
docker-compose down

# Detener, eliminar contenedores y volúmenes (elimina todos los datos)
docker-compose down -v
```

#### Reiniciar después de cambios
```bash
docker-compose restart rails
```
*Sino funciona con "rails" como nombre: inbestia_dashboard-rails-1*

### Solución de problemas comunes

#### Errores de conexión con la API

Si experimentas problemas de conexión con la API de inBestia:

1. Verifica que la API key en tu archivo `.env` sea correcta y coincida con la configurada en el backend
2. **Importante**: La URL base de la API debe ser `http://192.168.65.254:8080` (sin `/api/v1` al final)
3. Asegúrate que el servidor backend de inBestia esté en ejecución
4. Si estás en entorno de desarrollo, puedes activar `USE_MOCK_API=true` para usar datos simulados

Para depurar problemas de autenticación, puedes revisar los logs del servidor Rails y también los logs del backend de inBestia.

## Configuración rápida para un nuevo entorno

Para configurar rápidamente la aplicación en un nuevo entorno:

```bash
# 1. Clonar el repositorio y acceder a la carpeta
git clone [URL_DEL_REPOSITORIO] inbestia_dashboard
cd inbestia_dashboard

# 2. Crear archivo .env con la configuración correcta
cat > .env << EOF
# Configuración de la API de inBestia
# Importante: La URL BASE no debe incluir /api/v1, eso se añade automáticamente en el código
INBESTIA_API_URL=http://192.168.65.254:8080
INBESTIA_API_KEY=inbestia2025key
INBESTIA_API_TIMEOUT=30
# Usar datos reales
USE_MOCK_API=false
EOF

# 3. Iniciar los contenedores
docker-compose up -d

# 4. Verificar la configuración
docker-compose logs rails | grep "CONFIGURACIÓN API INBESTIA"

# 5. Probar la conectividad
docker-compose exec rails ruby /app/scripts/test_connectivity.rb
```

## indicadores

RSI (Relative Strength Index):
Gráfico de línea similar al EMA
Rango de 0-100
Líneas de referencia en 30 (sobreventa) y 70 (sobrecompra)
Colores diferentes para zonas de sobrecompra/sobreventa
SMA (Simple Moving Average):
Gráfico de línea similar al EMA
Podríamos mostrar múltiples períodos (20, 50, 200 días)
Diferentes colores para cada período
Volumen:
Gráfico de barras
Mostrar volumen diario
Color basado en si el precio subió o bajó
Comparación de Proveedores:
Gráfico de líneas múltiples
Mostrar precios de diferentes proveedores
Incluir línea de precio reconciliado
Outliers:
Gráfico de dispersión
Mostrar puntos de datos anómalos
Diferentes colores según el tipo de outlier
Calidad de Datos:
Gráfico de radar
Mostrar métricas de calidad (completitud, consistencia, precisión, puntualidad)
Comparación entre proveedores
Rendimiento del Sistema:
Gráfico de líneas
Mostrar CPU, memoria, conexiones DB
Líneas de referencia para umbrales
Reconciliación de Datos:
Gráfico de barras apiladas
Mostrar inconsistencias por símbolo
Tasa de resolución
Puntuaciones Financieras:
Gráfico de barras
Mostrar componentes de la puntuación (tendencia, momentum, volatilidad, etc.)
Comparación entre activos
Tendencia de Precios:
Gráfico de líneas con bandas
Mostrar precio actual
Bandas de volatilidad
Líneas de soporte/resistencia