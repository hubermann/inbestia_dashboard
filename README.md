# inBestia Dashboard

Panel de administración y monitoreo para el sistema multi-proveedor inBestia.

## Descripción

inBestia Dashboard es una aplicación web construida con Ruby on Rails que proporciona una interfaz visual para monitorear y administrar el sistema multi-proveedor de inBestia. El dashboard permite visualizar métricas, estado de los proveedores, calidad de datos, y ofrece herramientas de análisis financiero y administración del sistema.

## Estado Actual del Desarrollo

Este dashboard está en fase de desarrollo activo:

✅ **Completado**:
- Autenticación API con API key para backend de inBestia
- Configuración de datos simulados (mocks) con `USE_MOCK_API=true`
- Implementación base de `ApiClient` para comunicación con inBestia API
- Estructura principal de vistas y controladores
- Configuración de middleware para caché y compresión
- Scripts de pruebas de rendimiento con Puppeteer y Lighthouse
- Migración de SPA a arquitectura híbrida Rails + React
  - Cada página tiene su propio JavaScript independiente
  - Layout compartido y consistente
- Implementación de componentes con Ant Design
  - Layout principal responsive
  - Tema personalizado con soporte dark/light

🔄 **En Progreso**:
- Optimización de rendimiento y caché
- Pruebas de carga y rendimiento
- Mejora de métricas Web Vitals
- Limpieza de código y archivos obsoletos

📝 **Pendiente**:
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
# Verificar directorios y permisos para chunks
node scripts/verify-assets.js

# Limpiar posibles archivos antiguos
yarn clean

# Compilar JavaScript (desarrollo)
yarn build:dev

# Compilar CSS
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

3. Verificar y reconstruir assets después de los últimos cambios:
```bash
# Verificar directorios y permisos
docker-compose exec rails node scripts/verify-assets.js

# Si es necesario, reconstruir los assets
docker-compose exec rails yarn clean
docker-compose exec rails yarn build:dev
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
  - `javascript/` - Código JavaScript
    - `pages/` - Componentes React específicos de cada página
    - `controllers/` - Controladores Stimulus (si se usan)
  - `models/` - Modelos de datos
  - `views/` - Vistas y templates
  - `services/` - Servicios para lógica de negocio (incluye ApiClient)
  - `components/` - ViewComponents
  - `docs/` - Documentación del proyecto
- `config/` - Configuraciones de la aplicación
- `db/` - Migraciones y seeds
- `lib/` - Bibliotecas y tareas personalizadas
- `scripts/` - Scripts de utilidad para diagnóstico
- `public/assets/` - Archivos generados por esbuild (chunks, assets, etc.)

## Nueva Arquitectura de la Aplicación

La aplicación ha migrado de una Aplicación de Página Única (SPA) a un enfoque híbrido Rails + React, donde:

- Cada página es servida por Rails y carga su propio JavaScript específico
- Los componentes React se montan individualmente en cada página
- La navegación utiliza Turbo para transiciones fluidas
- El layout general (encabezado y barra lateral) es compartido por todas las páginas

Para más detalles sobre la arquitectura y cómo implementar nuevas páginas, consulta `README_ARQUITECTURA.md`.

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
- Ant Design para componentes UI
- esbuild para JavaScript

Para compilar los assets:
```bash
# Compilar JavaScript
yarn build

# Compilar CSS
yarn build:css

# Limpiar y reconstruir assets (útil si hay problemas de carga de chunks)
yarn clean
yarn rebuild
```

Para modo watch durante desarrollo:
```bash
bin/dev
```

#### Nuevos comandos disponibles

```bash
# Compilar en modo desarrollo (con sourcemaps)
yarn build:dev

# Compilar en modo producción (minificado)
yarn build:prod

# Iniciar en modo watch
yarn start

# Limpiar archivos generados de chunks
yarn clean

# Limpiar y reconstruir (solución rápida a problemas de chunks)
yarn rebuild
```

### Scripts de diagnóstico

El proyecto incluye scripts útiles para diagnosticar problemas:

```bash
# Verificar directorios y permisos para assets
node scripts/verify-assets.js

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

#### Verificar y reconstruir assets
```bash
# Verificar directorios y permisos
docker-compose exec rails node scripts/verify-assets.js

# Limpiar y reconstruir assets
docker-compose exec rails yarn clean
docker-compose exec rails yarn build:dev
```

#### Compilar CSS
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

#### Errores con los chunks de JavaScript

Si experimentas errores al cargar los chunks generados por esbuild:

1. **Verifica la consola del navegador** para identificar qué chunks no se están cargando
2. **Ejecuta la verificación de directorios**:
   ```bash
   docker-compose exec rails node scripts/verify-assets.js
   ```
3. **Reconstruye completamente los assets**:
   ```bash
   docker-compose exec rails yarn clean
   docker-compose exec rails yarn build:dev
   ```
4. **Verifica que el HTML carga el JavaScript correctamente**:
   - Asegúrate que en la vista se carga el script correcto para cada página:
   ```erb
   <% content_for :page_bundle do %>
     <script type="module" src="/assets/nombre_pagina.js"></script>
   <% end %>
   ```
5. **Reinicia el contenedor** si los problemas persisten:
   ```bash
   docker-compose restart rails
   ```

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

# 4. Verificar y reconstruir assets
docker-compose exec rails node scripts/verify-assets.js
docker-compose exec rails yarn clean
docker-compose exec rails yarn build:dev

# 5. Verificar la configuración
docker-compose logs rails | grep "CONFIGURACIÓN API INBESTIA"

# 6. Probar la conectividad
docker-compose exec rails ruby /app/scripts/test_connectivity.rb
```

## Indicadores

Indicador API | ¿Lo estás mostrando ahora? | Detalle
EMA | ✅ | Ya lo tenés en el dashboard.
SMA | ✅ | Ya lo tenés en el dashboard.
RSI | ✅ | Ya lo tenés.
MACD | ✅ | Ya lo tenés.
Bollinger Bands | ✅ | Ya lo tenés.
ADX | ✅ | Ya lo tenés.
Stochastic (K y D) | ✅ | Ya lo tenés.
ATR (Average True Range) | ✅ | Ya lo tenés.
OBV (On-Balance Volume) | ✅ | Ya lo tenés.
CCI (Commodity Channel Index) | ✅ | Ya lo tenés.
Acc/Dist (Accumulation/Distribution Line) | ✅ | Ya lo tenés.

Todos los indicadores técnicos están implementados y se muestran en el dashboard. Cada indicador tiene su propia visualización y se actualiza automáticamente con los datos más recientes.

En la pagina /debug mostramos si el dashboard esta trabajndo con datos reales o mock. 
Se agrego en la api al endpoint api/v1/info que muestre si la api esta mostrando datos reales o mock para tambien informarlo. 
```
"data_mode": "mock", ...
```

## Configuración de rendimiento

### Middleware y Caché

El dashboard utiliza una configuración específica de middleware para optimizar el rendimiento:

1. **DynamicCache**: Middleware personalizado para gestión de caché
   - Ubicación: `lib/middleware/dynamic_cache.rb`
   - Propósito: Manejo inteligente de caché según tipo de contenido

2. **ETag y Compresión**:
   ```ruby
   # Orden de middleware en config/application.rb
   config.middleware.insert_after ActionDispatch::Static, Rack::ETag
   config.middleware.insert_after Rack::ETag, Rack::Deflater
   ```

### Scripts de Pruebas de Rendimiento

El proyecto incluye scripts para medir el rendimiento:

```bash
# Ejecutar pruebas de rendimiento
node scripts/performance-test.js

# Ver resultados de pruebas
cat tmp/performance-results.json
```

Las pruebas incluyen:
- Métricas Web Vitals (FCP, LCP, FID, CLS)
- Tiempos de carga de recursos
- Rendimiento en múltiples rutas
- Análisis con Lighthouse
