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

# inBestia Dashboard

Panel de administración y monitoreo para el sistema multi-proveedor inBestia.

## Descripción

inBestia Dashboard es una aplicación web construida con Ruby on Rails que proporciona una interfaz visual para monitorear y administrar el sistema multi-proveedor de inBestia. El dashboard permite visualizar métricas, estado de los proveedores, calidad de datos, y ofrece herramientas de análisis financiero y administración del sistema.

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

### Solución de problemas comunes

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

## Contribuir

1. Crear una rama para tu característica (`git checkout -b feature/amazing-feature`)
2. Commit de tus cambios (`git commit -m 'Add some amazing feature'`)
3. Push a la rama (`git push origin feature/amazing-feature`)
4. Abre un Pull Request

## Licencia

[Incluir información de licencia]

## Contacto

[Información de contacto o soporte]