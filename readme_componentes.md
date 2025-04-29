# Guía de uso de los componentes en el Dashboard inBestia

Este documento sirve como guía para el uso de los componentes View Components implementados en el Dashboard de inBestia. Estos componentes están diseñados para crear una interfaz de usuario consistente, reducir la duplicación de código y facilitar el mantenimiento.

## Índice

1. [MetricCardComponent](#1-metriccardcomponent)
2. [ChartComponent](#2-chartcomponent)
3. [ComparisonChartComponent](#3-comparisonchartcomponent)
4. [DataTableComponent](#4-datatablecomponent)
5. [StatusIndicatorComponent](#5-statusindicatorcomponent)
6. [Integrando múltiples componentes](#integrando-múltiples-componentes-en-una-vista)
7. [Uso en controladores](#uso-en-controladores)
8. [Mejores prácticas](#mejores-prácticas-al-usar-componentes)

## 1. MetricCardComponent

Este componente muestra un valor métrico con un título y, opcionalmente, un subtítulo.

### Parámetros

| Parámetro | Tipo | Descripción | Requerido | Valor por defecto |
|-----------|------|-------------|-----------|-------------------|
| title | String | Título del indicador | Sí | - |
| value | String | Valor a mostrar | Sí | - |
| subtitle | String | Texto descriptivo adicional | No | nil |
| percentage | Float | Valor porcentual para colorear automáticamente | No | nil |
| color | String | Clase CSS de color (anula percentage) | No | nil |

### Uso básico:

```erb
<%= render(MetricCardComponent.new(
  title: "CPU Usage",
  value: "45%"
)) %>
```

### Con subtítulo:

```erb
<%= render(MetricCardComponent.new(
  title: "Memory Usage",
  value: "2.4 GB",
  subtitle: "of 8 GB total"
)) %>
```

### Con porcentaje para coloración automática:

```erb
<%= render(MetricCardComponent.new(
  title: "Daily Change",
  value: "2.3%",
  subtitle: "vs yesterday",
  percentage: 2.3
)) %>
```

### En un grid de métricas:

```erb
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
  <%= render(MetricCardComponent.new(
    title: "Price",
    value: format_currency(@asset.price),
    subtitle: "Current price"
  )) %>
  
  <%= render(MetricCardComponent.new(
    title: "Change",
    value: format_percentage(@asset.change_percent, show_plus: true),
    subtitle: "24h change",
    percentage: @asset.change_percent
  )) %>
  
  <%= render(MetricCardComponent.new(
    title: "Volume",
    value: number_to_human(@asset.volume),
    subtitle: "24h volume"
  )) %>
  
  <%= render(MetricCardComponent.new(
    title: "Market Cap",
    value: number_to_human(@asset.market_cap),
    subtitle: "Total value"
  )) %>
</div>
```

## 2. ChartComponent

Este componente renderiza diferentes tipos de gráficos utilizando Chartkick.

### Parámetros

| Parámetro | Tipo | Descripción | Requerido | Valor por defecto |
|-----------|------|-------------|-----------|-------------------|
| data | Array/Hash | Datos para el gráfico | Sí | - |
| type | Symbol | Tipo de gráfico (:line, :bar, :pie, :column, :area) | No | :line |
| title | String | Título del gráfico | No | nil |
| subtitle | String | Subtítulo del gráfico | No | nil |
| height | String | Clase CSS para la altura | No | "h-80" |
| options | Hash | Opciones adicionales para Chartkick | No | {} |

### Gráfico de línea básico:

```erb
<%= render(ChartComponent.new(
  data: @price_data,
  title: "Price History",
  subtitle: "Last 30 days"
)) %>
```

### Gráfico de barras:

```erb
<%= render(ChartComponent.new(
  data: @volume_data,
  type: :bar,
  title: "Volume by Day",
  height: "h-96"
)) %>
```

### Gráfico circular:

```erb
<%= render(ChartComponent.new(
  data: @market_share_data,
  type: :pie,
  title: "Market Share Distribution"
)) %>
```

### Con opciones personalizadas:

```erb
<%= render(ChartComponent.new(
  data: @price_data,
  title: "Price with Moving Averages",
  options: {
    colors: ["#3B82F6", "#10B981", "#EF4444"],
    curve: false,
    library: {
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  }
)) %>
```

## 3. ComparisonChartComponent

Este componente es específico para comparar múltiples series de datos.

### Parámetros

| Parámetro | Tipo | Descripción | Requerido | Valor por defecto |
|-----------|------|-------------|-----------|-------------------|
| data | Array | Array de objetos {name, data} | Sí | - |
| title | String | Título del gráfico | Sí | - |
| subtitle | String | Subtítulo del gráfico | No | nil |
| height | String | Clase CSS para la altura | No | "h-80" |
| legend | Boolean | Mostrar leyenda | No | true |

### Comparación de precios entre símbolos:

```erb
<%= render(ComparisonChartComponent.new(
  data: [
    { name: "AAPL", data: @apple_data },
    { name: "MSFT", data: @microsoft_data },
    { name: "GOOGL", data: @google_data }
  ],
  title: "Price Comparison",
  subtitle: "Last 3 months"
)) %>
```

### Comparación de datos de diferentes proveedores:

```erb
<%= render(ComparisonChartComponent.new(
  data: [
    { name: "Alpha Vantage", data: @alpha_vantage_data },
    { name: "Yahoo Finance", data: @yahoo_finance_data },
    { name: "Polygon.io", data: @polygon_data }
  ],
  title: "AAPL Price by Provider",
  subtitle: "Last 7 days",
  legend: true
)) %>
```

## 4. DataTableComponent

Este componente muestra datos tabulares con soporte para paginación.

### Parámetros

| Parámetro | Tipo | Descripción | Requerido | Valor por defecto |
|-----------|------|-------------|-----------|-------------------|
| columns | Array | Nombres de las columnas | Sí | - |
| data | Array | Datos para mostrar (array de hashes) | Sí | - |
| empty_message | String | Mensaje cuando no hay datos | No | "No data available" |
| per_page | Integer | Elementos por página | No | 10 |
| current_page | Integer | Página actual | No | 1 |
| total_pages | Integer | Total de páginas (se calcula automáticamente si no se proporciona) | No | nil |
| row_class | String | Clases CSS para las filas | No | nil |
| striped | Boolean | Alternar colores de filas | No | true |

### Tabla básica:

```erb
<%= render(DataTableComponent.new(
  columns: ["Symbol", "Price", "Change", "Volume"],
  data: @assets
)) %>
```

### Con paginación:

```erb
<%= render(DataTableComponent.new(
  columns: ["Symbol", "Price", "Change", "Volume"],
  data: @assets,
  per_page: 10,
  current_page: params[:page] ? params[:page].to_i : 1
)) %>
```

### Con mensaje personalizado para datos vacíos:

```erb
<%= render(DataTableComponent.new(
  columns: ["Date", "Open", "High", "Low", "Close", "Volume"],
  data: @price_history,
  empty_message: "No historical data available for this symbol"
)) %>
```

### Con personalización de filas:

```erb
<%= render(DataTableComponent.new(
  columns: ["Symbol", "Price", "Change", "Volume"],
  data: @assets,
  row_class: "hover:bg-blue-50 cursor-pointer",
  striped: true
)) %>
```

## 5. StatusIndicatorComponent

Este componente muestra indicadores visuales de estado.

### Parámetros

| Parámetro | Tipo | Descripción | Requerido | Valor por defecto |
|-----------|------|-------------|-----------|-------------------|
| status | String/Symbol | Estado ('success', 'warning', 'error', etc.) | Sí | - |
| label | String | Texto del indicador | Sí | - |
| size | Symbol | Tamaño (:small, :medium, :large) | No | :medium |

### Uso básico:

```erb
<%= render(StatusIndicatorComponent.new(
  status: "online",
  label: "API Connected"
)) %>
```

### Diferentes estados:

```erb
<%= render(StatusIndicatorComponent.new(
  status: "warning",
  label: "Rate Limit Warning"
)) %>

<%= render(StatusIndicatorComponent.new(
  status: "error",
  label: "Connection Failed"
)) %>
```

### Con diferentes tamaños:

```erb
<%= render(StatusIndicatorComponent.new(
  status: "success",
  label: "Task Completed",
  size: :small
)) %>

<%= render(StatusIndicatorComponent.new(
  status: "error",
  label: "Critical Error",
  size: :large
)) %>
```

## Integrando múltiples componentes en una vista

A continuación, te muestro un ejemplo completo de cómo podrías usar varios componentes juntos en una vista del dashboard:

```erb
<div class="container mx-auto px-4 py-8">
  <h1 class="text-3xl font-bold mb-8">Asset Overview: <%= @symbol %></h1>
  
  <!-- Estado del proveedor -->
  <div class="mb-6 flex items-center justify-between">
    <h2 class="text-xl font-semibold">Data Provider Status</h2>
    <div class="flex space-x-4">
      <% @providers.each do |provider| %>
        <%= render(StatusIndicatorComponent.new(
          status: provider["available"] ? "online" : "offline",
          label: provider["name"],
          size: :medium
        )) %>
      <% end %>
    </div>
  </div>
  
  <!-- Métricas clave -->
  <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
    <%= render(MetricCardComponent.new(
      title: "Current Price",
      value: format_currency(@asset.price),
      subtitle: "Last updated: #{time_ago_in_words(@asset.updated_at)} ago"
    )) %>
    
    <%= render(MetricCardComponent.new(
      title: "24h Change",
      value: format_percentage(@asset.change_percent, show_plus: true),
      percentage: @asset.change_percent,
      subtitle: "vs yesterday"
    )) %>
    
    <%= render(MetricCardComponent.new(
      title: "Volume",
      value: number_to_human(@asset.volume),
      subtitle: "Last 24 hours"
    )) %>
    
    <%= render(MetricCardComponent.new(
      title: "inBestia Score",
      value: "#{@asset.total_score}/10",
      subtitle: @asset.operation_type,
      color: @asset.score_color
    )) %>
  </div>
  
  <!-- Gráficos -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
    <%= render(ChartComponent.new(
      data: @price_history,
      title: "Price History",
      subtitle: "Last 30 days"
    )) %>
    
    <%= render(ComparisonChartComponent.new(
      data: [
        { name: "Price", data: @price_history },
        { name: "50-day SMA", data: @sma_data },
        { name: "20-day EMA", data: @ema_data }
      ],
      title: "Price with Moving Averages"
    )) %>
  </div>
  
  <!-- Tabla de datos históricos -->
  <div class="mb-8">
    <h2 class="text-xl font-semibold mb-4">Historical Data</h2>
    
    <%= render(DataTableComponent.new(
      columns: ["Date", "Open", "High", "Low", "Close", "Volume", "Change %"],
      data: @daily_data,
      per_page: 10,
      current_page: params[:page] ? params[:page].to_i : 1
    )) %>
  </div>
  
  <!-- Comparación de proveedores -->
  <div class="mb-8">
    <h2 class="text-xl font-semibold mb-4">Provider Comparison</h2>
    
    <%= render(ComparisonChartComponent.new(
      data: [
        { name: "Alpha Vantage", data: @provider_comparison[:alpha_vantage] },
        { name: "Yahoo Finance", data: @provider_comparison[:yahoo_finance] },
        { name: "Polygon.io", data: @provider_comparison[:polygon] },
        { name: "Reconciled", data: @provider_comparison[:reconciled] }
      ],
      title: "Price by Data Provider",
      subtitle: "Last 5 days"
    )) %>
  </div>
</div>
```

## Uso en controladores

Para que los componentes funcionen correctamente, necesitas preparar los datos adecuados en tus controladores. Aquí hay un ejemplo de cómo podría verse un controlador:

```ruby
class AssetsController < ApplicationController
  def show
    @symbol = params[:symbol]
    @timeframe = params[:timeframe] || 'daily'
    
    # Obtener datos del activo
    asset_response = ApiClient.new.get_analyze(symbol: @symbol, timeframe: @timeframe)
    @asset = AssetDecorator.new(OpenStruct.new(asset_response[:data])) if asset_response[:success]
    
    # Obtener estado de los proveedores
    provider_response = ApiClient.new.get_provider_status
    @providers = provider_response[:success] ? provider_response[:data] : []
    
    # Obtener datos históricos
    start_date = 30.days.ago.to_date
    end_date = Date.today
    historical_response = ApiClient.new.get_historical(
      symbol: @symbol, 
      start_date: start_date,
      end_date: end_date,
      timeframe: @timeframe
    )
    
    if historical_response[:success]
      # Preparar datos para gráficos
      @price_history = historical_response[:data].map do |item|
        [item['date'], item['close']]
      end
      
      @daily_data = historical_response[:data].map do |item|
        prev_close = item['prev_close'] || 0
        change_percent = prev_close.zero? ? 0 : ((item['close'] - prev_close) / prev_close * 100).round(2)
        
        {
          'Date' => item['date'],
          'Open' => number_to_currency(item['open']),
          'High' => number_to_currency(item['high']),
          'Low' => number_to_currency(item['low']),
          'Close' => number_to_currency(item['close']),
          'Volume' => number_to_human(item['volume']),
          'Change %' => change_percent >= 0 ? "+#{change_percent}%" : "#{change_percent}%"
        }
      end
      
      # Obtener indicadores técnicos
      indicators_response = ApiClient.new.get_indicators(symbol: @symbol)
      if indicators_response[:success]
        @sma_data = prepare_indicator_data(historical_response[:data], indicators_response[:data]['sma'])
        @ema_data = prepare_indicator_data(historical_response[:data], indicators_response[:data]['ema'])
      end
      
      # Obtener comparación de proveedores
      comparison_response = ApiClient.new.get_provider_comparison(
        symbol: @symbol,
        start_date: 5.days.ago.to_date,
        end_date: Date.today,
        timeframe: @timeframe
      )
      
      if comparison_response[:success]
        @provider_comparison = {
          alpha_vantage: [],
          yahoo_finance: [],
          polygon: [],
          reconciled: []
        }
        
        comparison_response[:data]['data_points'].each do |point|
          date = point['date']
          
          point['providers'].each do |provider, data|
            @provider_comparison[provider.to_sym] << [date, data['close']]
          end
          
          @provider_comparison[:reconciled] << [date, point['reconciled']['close']]
        end
      end
    end
  end
  
  private
  
  def prepare_indicator_data(price_data, indicator_data)
    return [] unless indicator_data
    
    result = []
    price_data.each_with_index do |price_point, index|
      next unless indicator_data[index]
      result << [price_point['date'], indicator_data[index]]
    end
    result
  end
end
```

## Mejores prácticas al usar componentes

1. **Separación de responsabilidades**: Deja que los componentes manejen la presentación, y que los controladores y decoradores se encarguen de preparar los datos.

2. **Datos consistentes**: Asegúrate de proporcionar a los componentes datos en el formato que esperan.

3. **Manejo de errores**: Siempre verifica que los datos estén disponibles antes de pasarlos a los componentes.

4. **Reutilización**: Piensa en cada componente como una pieza reutilizable que debe funcionar en diferentes contextos.

5. **Nombres de clases CSS consistentes**: Mantén una coherencia en las clases de Tailwind que usas en los componentes.

6. **Documentación**: Añade comentarios a tus vistas para explicar cómo se usan los componentes.

7. **Testing**: Escribe pruebas para tus componentes para asegurar que muestran correctamente los datos con diferentes parámetros.

## Helpers útiles para trabajar con componentes

### format_helper.rb

```ruby
def format_percentage(value, precision: 2, show_plus: false)
  return "N/A" if value.nil?
  
  formatted = number_with_precision(value, precision: precision)
  if value > 0 && show_plus
    "+#{formatted}%"
  else
    "#{formatted}%"
  end
end

def format_currency(value, precision: 2)
  return "N/A" if value.nil?
  
  "$#{number_with_precision(value, precision: precision)}"
end
```

### ui_helper.rb

```ruby
def status_badge(status, text = nil)
  status_class = case status.to_s.downcase
                 when 'success', 'online', 'active', 'true'
                   'bg-green-100 text-green-800'
                 when 'warning', 'pending'
                   'bg-yellow-100 text-yellow-800'
                 when 'error', 'offline', 'inactive', 'false'
                   'bg-red-100 text-red-800'
                 else
                   'bg-gray-100 text-gray-800'
                 end
  
  content_tag :span, text || status.to_s.titleize, 
              class: "px-2 inline-flex text-xs leading-5 font-semibold rounded-full #{status_class}"
end

def card_wrapper(&block)
  content_tag :div, capture(&block), class: 'border rounded-lg shadow p-6 bg-white'
end

def progress_bar(value, max = 100, color_class = nil)
  percentage = [(value.to_f / max * 100).to_i, 100].min
  
  color = color_class || if percentage < 30
                          'bg-red-600'
                        elsif percentage < 70
                          'bg-yellow-500'
                        else
                          'bg-green-600'
                        end
  
  content_tag :div, class: 'w-full bg-gray-200 rounded-full h-2.5' do
    content_tag :div, '', class: "#{color} h-2.5 rounded-full", style: "width: #{percentage}%"
  end
end
```

### chart_helper.rb

```ruby
def standard_chart_options(type:, colors: nil)
  options = {
    curve: true,
    points: false,
    library: {
      elements: {
        point: {
          radius: 0,
          hitRadius: 5,
          hoverRadius: 6
        },
        line: {
          tension: 0.3
        }
      },
      plugins: {
        legend: {
          display: type != :single
        },
        tooltip: {
          mode: 'index',
          intersect: false
        }
      },
      scales: {
        y: {
          beginAtZero: false,
          grid: {
            color: "rgba(0,0,0,0.05)"
          }
        },
        x: {
          type: 'time',
          time: {
            unit: 'day',
            tooltipFormat: 'MMM dd, yyyy'
          },
          ticks: {
            autoSkip: true,
            maxTicksLimit: 12
          }
        }
      }
    }
  }
  
  options[:colors] = colors if colors.present?
  options
end
```
