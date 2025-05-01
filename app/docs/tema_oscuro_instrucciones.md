# Instrucciones para probar el tema oscuro y el nuevo layout

Después de implementar los cambios para añadir el tema oscuro y el nuevo layout similar a Ant Design Pro, sigue estos pasos para ver los cambios:

## Paso 1: Compilar los cambios

```bash
# Limpia los archivos anteriores (importante)
yarn clean

# Compila el JavaScript con la nueva implementación
yarn build:dev
```

## Paso 2: Verificar la aplicación

1. Recarga la página en el navegador
2. Deberías ver el nuevo dashboard analítico con estadísticas y gráficos
3. En la esquina superior derecha hay un interruptor para cambiar entre tema claro y oscuro
4. Puedes navegar entre diferentes secciones usando el menú lateral:
   - Dashboard (muestra el panel analítico)
   - Proveedores (muestra el estado de los proveedores)
   - Calidad de Datos (muestra comparativas)

## Características implementadas

### 1. Tema oscuro/claro

- Interruptor en la parte superior derecha
- Guarda la preferencia en localStorage
- Aplica transiciones suaves al cambiar de tema
- Cambia todos los componentes automáticamente

### 2. Interfaz al estilo Ant Design Pro

- Panel analítico con estadísticas y gráficos
- Diseño responsive que se adapta a diferentes tamaños de pantalla
- Menú lateral colapsable
- Navegación entre diferentes secciones
- Visualizaciones para el estado de los proveedores

### 3. Componentes de datos

- Tarjetas de estadísticas
- Tablas de datos
- Barras de progreso
- Visualizaciones para API y proveedores

## Solución de problemas

Si no ves los cambios o hay errores:

1. Verifica la consola del navegador para ver si hay errores de JavaScript
2. Asegúrate de que los chunks se estén cargando correctamente
3. Si hay errores con los chunks, ejecuta:
   ```bash
   yarn clean && yarn build:dev
   ```

4. Si sigues teniendo problemas, reinicia el servidor:
   ```bash
   docker-compose restart rails  # Si usas Docker
   # o
   bin/dev restart              # Si usas desarrollo local
   ```

## Personalización adicional

Este layout puede personalizarse fácilmente:

1. Para cambiar los colores del tema:
   - Modifica el objeto `token` en el componente `ConfigProvider`
   - Ejemplo: `colorPrimary: '#1DA57A'` para usar un color verde

2. Para añadir nuevas secciones:
   - Añade elementos al array `items` del menú
   - Crea un nuevo componente para la sección
   - Añade un nuevo caso en la función `renderContent`