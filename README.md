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
docker-compose exec app rails db:create db:migrate db:seed
```

## Estructura del proyecto

- `app/` - Código principal de la aplicación
  - `assets/` - JavaScript, CSS e imágenes
  - `controllers/` - Controladores de la aplicación
  - `models/` - Modelos de datos
  - `views/` - Vistas y templates
  - `services/` - Servicios para lógica de negocio
  - `components/` - ViewComponents
- `config/` - Configuraciones de la aplicación
- `db/` - Migraciones y seeds
- `lib/` - Bibliotecas y tareas personalizadas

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

### Variables de Entorno

El proyecto utiliza variables de entorno para configurar la conexión con la API de inBestia:

- `INBESTIA_API_URL`: URL base de la API de inBestia (por defecto: `http://localhost:8080/api/v1`)
- `INBESTIA_API_TIMEOUT`: Tiempo máximo de espera para llamadas a la API (en segundos)
- `INBESTIA_API_KEY`: Clave de API utilizada para autenticación con la API de inBestia

Para desarrollo local, estas variables pueden definirse en el archivo `.env`:

```bash
# Ejemplo de configuración en .env
INBESTIA_API_URL=http://localhost:8080/api/v1
INBESTIA_API_TIMEOUT=30
INBESTIA_API_KEY=tu_api_key_de_inbestia
```

> **Importante**: La API key debe coincidir con la configurada en el backend de inBestia. Si no configuras la API key, no podrás conectarte correctamente al backend.

### Solución de problemas comunes

#### Errores de conexión con la API

Si experimentas problemas de conexión con la API de inBestia:

1. Verifica que la API key en tu archivo `.env` sea correcta y coincida con la configurada en el backend
2. Comprueba que la URL de la API sea correcta (`INBESTIA_API_URL`)
3. Asegúrate que el servidor backend de inBestia esté en ejecución
4. Si estás en entorno de desarrollo, puedes activar `USE_MOCK_API=true` para usar datos simulados

Para depurar problemas de autenticación, puedes revisar los logs del servidor Rails y también los logs del backend de inBestia.

#### Errores de "Uninitialized constant" en controladores

Si encuentras errores como `uninitialized constant SystemsController`:

1. Verifica que el controlador esté definido en singular (`SystemController`)
2. Asegúrate de que la ruta especifique explícitamente el controlador:
   ```ruby
   resource :system, controller: 'system', only: [:show]
   ```

#### Errores de "undefined local variable or method" para rutas

Si encuentras errores como `undefined local variable or method 'comparison_data_quality_index_path'`:

1. Para recursos singulares, usa el formato `accion_recurso_path` (sin "index")
2. Ejemplo: cambia `comparison_data_quality_index_path` a `comparison_data_quality_path`

#### Problemas con Tailwind CSS

Si encuentras errores al compilar los estilos de Tailwind:

1. Asegúrate de tener todas las dependencias instaladas:
```bash
yarn install
```

2. Si hay problemas con el comando `postcss`, instala explícitamente:
```bash
yarn add postcss-cli --dev
```

3. Verifica la configuración en `postcss.config.js` y `tailwind.config.js`

#### Errores de JavaScript

Si experimentas problemas con las gráficas o componentes JavaScript:

1. Asegúrate de que Chartkick y Chart.js estén correctamente instalados:
```bash
yarn add chartkick chart.js
```

2. Verifica que los activos se incluyan correctamente en el layout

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

#### Solucionar problemas con Tailwind CSS

```bash
# Dentro del contenedor, reinstalar dependencias si hay problemas con Tailwind
docker-compose exec rails yarn install

# Compilar CSS con comando de depuración para ver más información
docker-compose exec rails yarn build:css --verbose

# Regenerar completamente los assets
docker-compose exec rails rm -rf node_modules yarn.lock
docker-compose exec rails yarn install
docker-compose exec rails yarn build:css
```

## Contribuir

1. Crear una rama para tu característica (`git checkout -b feature/amazing-feature`)
2. Commit de tus cambios (`git commit -m 'Add some amazing feature'`)
3. Push a la rama (`git push origin feature/amazing-feature`)
4. Abre un Pull Request

## Licencia

[Incluir información de licencia]

## Contacto

[Información de contacto o soporte]