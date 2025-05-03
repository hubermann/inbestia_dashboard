# Implementación del Dashboard de Monitoreo para inBestia

Este documento detalla el proceso de implementación del dashboard de monitoreo del sistema para la plataforma inBestia, siguiendo la arquitectura Multi-Provider y los estándares de diseño establecidos.

## Requisitos y Objetivos

El dashboard de monitoreo tiene como objetivo proporcionar una vista completa del estado del sistema, incluyendo:

1. **Estado de los proveedores de datos** (Alpha Vantage, Yahoo Finance, Polygon.io, etc.)
2. **Métricas del sistema** (CPU, memoria, conexiones a BD, caché)
3. **Calidad de datos** por proveedor y símbolo
4. **Métricas de reconciliación** de datos entre distintos proveedores
5. **Sistema de alertas** para notificar problemas o estados críticos

## Arquitectura implementada

### Estructura de componentes React

El sistema de monitoreo se implementó como una Single Page Application integrada en el dashboard principal, siguiendo estos principios:

- **Modularidad**: Componentes independientes para cada sección
- **Reutilización**: Componentes compartidos para visualizaciones comunes
- **Responsividad**: Diseño adaptable a diferentes tamaños de pantalla
- **Actualizaciones automáticas**: Refresco periódico de datos

La estructura de componentes implementada es:

```
SystemMonitoring/
├── index.jsx                  # Componente principal que integra todos los paneles
├── ProviderStatusPanel.jsx    # Panel de estado de proveedores
├── SystemMetricsPanel.jsx     # Panel de métricas del sistema
├── DataQualityPanel.jsx       # Panel de calidad de datos
├── ReconciliationPanel.jsx    # Panel de reconciliación
└── AlertsPanel.jsx            # Panel de alertas y eventos
```

### Integración con la API

Se implementaron los siguientes endpoints para proporcionar datos al dashboard:

- `/api/v1/metrics/system` - Métricas del sistema (CPU, memoria, etc.)
- `/api/v1/providers/status` - Estado de los proveedores de datos
- `/api/v1/metrics/data_quality` - Métricas de calidad de datos
- `/api/v1/metrics/reconciliation` - Datos de reconciliación

## Proceso de implementación

A continuación se detallan los pasos principales para la implementación:

### 1. Configuración inicial

1. **Análisis del sistema existente**:
   - Identificar componentes y rutas existentes
   - Revisar la API disponible y sus endpoints
   - Determinar la estructura de datos necesaria

2. **Planificación de la arquitectura**:
   - Definir la estructura de componentes
   - Diseñar los flujos de datos
   - Establecer los mecanismos de actualización

### 2. Implementación del componente principal

```jsx
// SystemMonitoring/index.jsx - Componente principal
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Tabs, Typography, Spin, Alert, Button, Divider } from 'antd';
import { MonitorOutlined, ApiOutlined, BarChartOutlined, CloudSyncOutlined, ReloadOutlined, BellOutlined } from '@ant-design/icons';

// Import components
import ProviderStatusPanel from './ProviderStatusPanel';
import SystemMetricsPanel from './SystemMetricsPanel';
import DataQualityPanel from './DataQualityPanel';
import ReconciliationPanel from './ReconciliationPanel';
import AlertsPanel from './AlertsPanel';

const { Title } = Typography;
const { TabPane } = Tabs;

const SystemMonitoring = () => {
  // Estados para los datos
  const [loading, setLoading] = useState(true);
  const [systemMetrics, setSystemMetrics] = useState(null);
  const [providersStatus, setProvidersStatus] = useState(null);
  const [dataQualityMetrics, setDataQualityMetrics] = useState(null);
  const [reconciliationMetrics, setReconciliationMetrics] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('metrics');

  // Carga inicial de datos y configuración de actualización periódica
  useEffect(() => {
    fetchData();
    
    const intervalId = setInterval(() => {
      fetchData(false); // No mostrar indicador de carga en actualizaciones
    }, 30000); // Actualizar cada 30 segundos
    
    return () => clearInterval(intervalId);
  }, []);

  // Función para obtener datos de todos los endpoints
  const fetchData = async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    
    setError(null);
    
    try {
      // Obtener métricas del sistema
      const systemResponse = await fetch('/api/v1/metrics/system');
      if (!systemResponse.ok) {
        throw new Error(`System metrics API error: ${systemResponse.status}`);
      }
      const systemData = await systemResponse.json();
      setSystemMetrics(systemData);
      
      // Obtener estado de proveedores
      const providersResponse = await fetch('/api/v1/providers/status');
      if (!providersResponse.ok) {
        throw new Error(`Providers status API error: ${providersResponse.status}`);
      }
      const providersData = await providersResponse.json();
      setProvidersStatus(providersData);
      
      // Obtener métricas de calidad de datos
      const qualityResponse = await fetch('/api/v1/metrics/data_quality');
      if (!qualityResponse.ok) {
        throw new Error(`Data quality API error: ${qualityResponse.status}`);
      }
      const qualityData = await qualityResponse.json();
      setDataQualityMetrics(qualityData);
      
      // Obtener métricas de reconciliación
      const reconciliationResponse = await fetch('/api/v1/metrics/reconciliation');
      if (!reconciliationResponse.ok) {
        throw new Error(`Reconciliation metrics API error: ${reconciliationResponse.status}`);
      }
      const reconciliationData = await reconciliationResponse.json();
      setReconciliationMetrics(reconciliationData);
    } catch (err) {
      console.error('Error fetching monitoring data:', err);
      setError(`Failed to load monitoring data: ${err.message}`);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  // Estados de carga y error
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <p>Loading system monitoring data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        message="Error"
        description={error}
        type="error"
        showIcon
        action={
          <Button type="primary" onClick={() => fetchData()}>
            Retry
          </Button>
        }
      />
    );
  }

  // Estructura del dashboard
  return (
    <div className="system-monitoring-page">
      <Title level={2}>System Monitoring</Title>
      
      {/* Sección de resumen siempre visible */}
      <Row gutter={[16, 16]} className="summary-section">
        <Col span={24}>
          <Card>
            <Row gutter={[16, 16]}>
              <Col xs={24} md={12}>
                <SystemMetricsPanel data={systemMetrics} compact={true} />
              </Col>
              <Col xs={24} md={12}>
                <ProviderStatusPanel data={providersStatus} compact={true} />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
      
      <Divider />
      
      {/* Sección principal con pestañas */}
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab={<span><MonitorOutlined /> System Metrics</span>} key="metrics">
          <SystemMetricsPanel data={systemMetrics} compact={false} />
        </TabPane>
        
        <TabPane tab={<span><ApiOutlined /> Provider Status</span>} key="providers">
          <ProviderStatusPanel data={providersStatus} compact={false} />
        </TabPane>
        
        <TabPane tab={<span><BarChartOutlined /> Data Quality</span>} key="quality">
          <DataQualityPanel data={dataQualityMetrics} />
        </TabPane>
        
        <TabPane tab={<span><CloudSyncOutlined /> Reconciliation</span>} key="reconciliation">
          <ReconciliationPanel data={reconciliationMetrics} />
        </TabPane>
        
        <TabPane tab={<span><BellOutlined /> Alerts & Events</span>} key="alerts">
          <AlertsPanel 
            providersData={providersStatus}
            systemMetrics={systemMetrics}
            reconciliationData={reconciliationMetrics}
            qualityData={dataQualityMetrics}
          />
        </TabPane>
      </Tabs>
      
      {/* Botón de actualización */}
      <div style={{ textAlign: 'right', marginTop: '16px' }}>
        <Button type="primary" icon={<ReloadOutlined />} onClick={() => fetchData()}>
          Refresh Data
        </Button>
      </div>
    </div>
  );
};

export default SystemMonitoring;
```

### 3. Implementación de los paneles específicos

Se implementaron cinco componentes principales:

1. **ProviderStatusPanel**: Muestra el estado actual de cada proveedor de datos con indicadores visuales y métricas clave.
2. **SystemMetricsPanel**: Visualiza las métricas del sistema con gráficos y medidores.
3. **DataQualityPanel**: Presenta métricas de calidad por proveedor y cobertura por símbolo.
4. **ReconciliationPanel**: Muestra datos de reconciliación con estadísticas y filtros.
5. **AlertsPanel**: Genera alertas y muestra un historial de eventos basados en el estado del sistema.

### 4. Configuración de las rutas en el backend

Para que el dashboard funcione correctamente, fue necesario configurar las rutas en el backend:

```ruby
# config/routes.rb
namespace :api do
  namespace :v1 do
    get 'metrics/system', to: 'metrics#system'
    get 'providers/status', to: 'metrics#providers'
    get 'metrics/data_quality', to: 'metrics#data_quality'
    get 'metrics/reconciliation', to: 'metrics#reconciliation'
  end
end
```

### 5. Implementación de los controladores

Se implementaron los controladores necesarios para proporcionar datos al frontend:

```ruby
# app/controllers/api/v1/metrics_controller.rb
module Api
  module V1
    class MetricsController < ApplicationController
      def system
        @api_client = ApiClient.new
        system_response = @api_client.get_system_metrics
        system_metrics = system_response[:success] ? system_response[:data] : {}
        
        render json: system_metrics
      end

      def providers
        @api_client = ApiClient.new
        provider_response = @api_client.get_provider_status
        providers = provider_response[:success] ? provider_response[:data] : []
        
        render json: providers
      end

      # Otros métodos para calidad de datos y reconciliación...
    end
  end
end
```

## Problemas encontrados y soluciones

Durante la implementación se encontraron varios desafíos:

### 1. Discrepancia entre rutas de API

**Problema**: Las rutas esperadas por el frontend no coincidían con las definidas en el backend.

**Solución**: Se actualizó el router de Rails para incluir las rutas que el frontend esperaba, manteniendo así la integridad del componente React sin necesidad de modificarlo.

```ruby
# config/routes.rb - Solución aplicada
namespace :api do
  namespace :v1 do
    # Rutas originales
    get 'system_metrics', to: 'metrics#system_metrics'
    get 'provider_status', to: 'metrics#provider_status'
    
    # Nuevas rutas para coincidir con el frontend
    get 'metrics/system', to: 'metrics#system'
    get 'providers/status', to: 'metrics#providers'
    get 'metrics/data_quality', to: 'metrics#data_quality'
    get 'metrics/reconciliation', to: 'metrics#reconciliation'
  end
end
```

### 2. Integración con el router de React

**Problema**: La navegación entre tabs dentro del dashboard no funcionaba correctamente al integrarse con el router de React.

**Solución**: Se implementó un estado local `activeTab` para gestionar la navegación entre pestañas, evitando así conflictos con el router principal.

### 3. Datos simulados vs. datos reales

**Problema**: Algunos endpoints necesarios no existían o no estaban completos en el backend.

**Solución temporal**: Se implementaron endpoints con datos simulados para permitir que la interfaz funcionara correctamente mientras se desarrollaban los endpoints reales.

```ruby
def data_quality
  # Datos simulados para desarrollo
  data_quality = {
    providers: [
      { 
        name: 'Alpha Vantage',
        type_code: 'alpha_vantage',
        metrics: {
          completeness: 0.95,
          consistency: 0.98,
          accuracy: 0.97,
          timeliness: 0.99
        }
      },
      # Más proveedores...
    ],
    symbols_coverage: [
      # Datos de cobertura por símbolo...
    ]
  }
  
  render json: data_quality
end
```

## Implementación con datos reales

Para implementar la versión con datos reales, se deben seguir estos pasos:

### 1. Actualizar la clase ApiClient

Crear o actualizar métodos en ApiClient para obtener los datos reales:

```ruby
class ApiClient
  # Métodos existentes...
  
  def get_data_quality_metrics
    # Implementar llamada a la API real
    response = make_request('/metrics/data_quality')
    # Procesar la respuesta
  end
  
  def get_reconciliation_metrics
    # Implementar llamada a la API real
    response = make_request('/metrics/reconciliation')
    # Procesar la respuesta
  end
end
```

### 2. Actualizar los controladores

Modificar los controladores para usar los datos reales en lugar de los simulados:

```ruby
def data_quality
  @api_client = ApiClient.new
  quality_response = @api_client.get_data_quality_metrics
  quality_data = quality_response[:success] ? quality_response[:data] : {}
  
  render json: quality_data
end

def reconciliation
  @api_client = ApiClient.new
  reconciliation_response = @api_client.get_reconciliation_metrics
  reconciliation_data = reconciliation_response[:success] ? reconciliation_response[:data] : []
  
  render json: reconciliation_data
end
```

### 3. Implementar manejo de errores

Mejorar el manejo de errores para proporcionar información útil al usuario:

```ruby
def data_quality
  @api_client = ApiClient.new
  
  begin
    quality_response = @api_client.get_data_quality_metrics
    quality_data = quality_response[:success] ? quality_response[:data] : {}
    
    render json: quality_data
  rescue => e
    Rails.logger.error("Error fetching data quality metrics: #{e.message}")
    render json: { error: "Could not fetch data quality metrics: #{e.message}" }, status: 500
  end
end
```

### 4. Actualizar la documentación

Mantener actualizada la documentación con las nuevas funcionalidades y estructuras de datos.

## Consideraciones para producción

Al desplegar este sistema en producción, considerar:

1. **Caché de datos**: Implementar un sistema de caché para reducir la carga en la API
2. **Monitoreo de rendimiento**: Añadir métricas para monitorear el rendimiento del dashboard
3. **Gestión de errores**: Implementar un sistema robusto de manejo de errores
4. **Seguridad**: Asegurar que solo usuarios autorizados puedan acceder a esta información
5. **Pruebas**: Implementar pruebas unitarias y de integración para asegurar la calidad

## Próximos pasos

1. **Integración de WebSockets**: Para actualizaciones en tiempo real
2. **Visualizaciones avanzadas**: Gráficos históricos de métricas
3. **Alertas configurables**: Permitir a los usuarios configurar sus propias alertas
4. **Exportación de datos**: Funcionalidad para exportar informes
5. **Dashboard personalizable**: Permitir a los usuarios personalizar su vista

## Recursos y referencias

- [Documentación de Ant Design](https://ant.design/components/overview/)
- [Guía de implementación de React en Rails](https://guides.rubyonrails.org/working_with_javascript_in_rails.html)
- [Documentación de la API de inBestia](../api_readme.md)


hemos implementado un manejo adecuado de errores tanto en el backend como en el frontend para proporcionar información clara a los usuarios cuando la API no está disponible o hay problemas de conexión.
Resumen de cambios realizados

Backend (API Endpoints):

Agregamos manejo de excepciones en todos los métodos del controlador de metrics
Los endpoints devuelven mensajes de error descriptivos y status 503 (Service Unavailable) cuando hay problemas
Se añadió logging de errores para facilitar la depuración


Frontend (Componente React):

Mejoramos el manejo de errores en las solicitudes de fetch
Mostramos mensajes de error detallados y descriptivos
Agregamos explicaciones sobre posibles causas del error
Incluimos botones para reintentar la conexión o regresar al dashboard principal
Diferenciamos entre errores completos y datos parcialmente cargados
Mejoramos el estilo de las alertas para mejor visibilidad