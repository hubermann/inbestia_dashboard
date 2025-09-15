class ApiClient
  # Definir errores específicos para la API
  class ApiConnectionError < StandardError; end
  class ApiResponseError < StandardError; end
  class ConnectionError < ApiConnectionError; end
  class ResponseError < ApiResponseError; end
  
  def initialize
    @use_mock = Rails.application.config.respond_to?(:use_mock_api) && Rails.application.config.use_mock_api
  end
  
  # Método para manejar errores de API de forma consistente
  def handle_api_error(error_message, original_error = nil)
    Rails.logger.error("API Error: #{error_message}")
    Rails.logger.error(original_error.backtrace.join("\n")) if original_error && original_error.backtrace
    
    raise ConnectionError, error_message
  end
  
  def analyze_asset(symbol, timeframe: 'daily', include_fundamental: false)
    if @use_mock
      {
        success: true,
        data: {
          'symbol' => symbol,
          'timeframe' => timeframe,
          'score' => rand(30..95),
          'technical_score' => rand(30..95),
          'fundamental_score' => include_fundamental ? rand(30..95) : nil,
          'trend_score' => rand(30..95),
          'momentum_score' => rand(30..95),
          'volatility_score' => rand(30..95),
          'volume_score' => rand(30..95),
          'suggested_operation' => ['buy', 'sell', 'hold'].sample,
          'explanation' => "Este es un análisis automático de #{symbol} basado en datos de múltiples proveedores. " + 
                          "El activo muestra una tendencia #{['alcista', 'bajista', 'lateral'].sample} con momentum #{['fuerte', 'débil', 'moderado'].sample}. " +
                          "La volatilidad es #{['alta', 'baja', 'moderada'].sample} y el volumen es #{['alto', 'bajo', 'moderado'].sample}.",
          'strengths' => [
            "Buen momentum en el corto plazo",
            "Tendencia alcista sostenida",
            "Volumen consistente"
          ],
          'weaknesses' => [
            "Alta volatilidad reciente",
            "Resistencia técnica cercana",
            "Divergencia en indicadores"
          ],
          'provider_data' => [
            {
              'name' => 'Alpha Vantage',
              'score' => rand(30..95),
              'technical_score' => rand(30..95),
              'fundamental_score' => include_fundamental ? rand(30..95) : nil,
              'suggested_operation' => ['buy', 'sell', 'hold'].sample
            },
            {
              'name' => 'Yahoo Finance',
              'score' => rand(30..95),
              'technical_score' => rand(30..95),
              'fundamental_score' => include_fundamental ? rand(30..95) : nil,
              'suggested_operation' => ['buy', 'sell', 'hold'].sample
            },
            {
              'name' => 'Polygon.io',
              'score' => rand(30..95),
              'technical_score' => rand(30..95),
              'fundamental_score' => include_fundamental ? rand(30..95) : nil,
              'suggested_operation' => ['buy', 'sell', 'hold'].sample
            }
          ]
        }
      }
    else
      # En producción, aquí harías la llamada a la API real
      begin
        # Llamada a la API real de inBestia
        # response = Faraday.post(
        #   "#{ENV['API_BASE_URL']}/api/v1/analyze",
        #   {
        #     symbol: symbol,
        #     timeframe: timeframe,
        #     include_fundamental: include_fundamental
        #   }.to_json,
        #   { 'Content-Type' => 'application/json' }
        # )
        # data = JSON.parse(response.body)
        # { success: response.status == 200, data: data }
        
        # Por ahora, usamos datos simulados
        analyze_asset_mock(symbol, timeframe, include_fundamental)
      rescue => e
        handle_api_error("Error analyzing asset: #{e.message}", e)
        { success: false, error: e.message, data: {} }
      end
    end
  end
  
  def get_historical_data(symbol, timeframe: 'daily', limit: 90)
    if @use_mock
      {
        success: true,
        data: {
          'symbol' => symbol,
          'timeframe' => timeframe,
          'data' => generate_historical_data(limit)
        }
      }
    else
      # En producción, aquí harías la llamada a la API real
      begin
        # Implementación real
        # response = Faraday.post(...)
        
        # Por ahora, usamos datos simulados
        get_historical_data_mock(symbol, timeframe, limit)
      rescue => e
        handle_api_error("Error fetching historical data: #{e.message}", e)
        { success: false, error: e.message, data: {} }
      end
    end
  end
  
  def get_financial_scores(top_n: 10)
    if @use_mock
      MockDataService.financial_scores(top_n)
    else
      # En producción, llamada a la API real
      MockDataService.financial_scores(top_n)
    end
  end
  
  def get_provider_status
    if @use_mock
      {
        success: true,
        data: [
          {
            'name' => 'Alpha Vantage',
            'type_code' => 'AlphaVantage',
            'available' => true,
            'active' => true,
            'rate_limit_remaining' => nil,
            'rate_limit_reset' => nil,
            'response_time_ms' => 856
          },
          {
            'name' => 'Yahoo Finance',
            'type_code' => 'YahooFinance',
            'available' => true,
            'active' => true,
            'rate_limit_remaining' => nil,
            'rate_limit_reset' => nil,
            'response_time_ms' => 1158
          },
          {
            'name' => 'finnhub',
            'type_code' => 'Finnhub',
            'available' => true,
            'active' => true,
            'rate_limit_remaining' => nil,
            'rate_limit_reset' => nil,
            'response_time_ms' => 375
          },
          {
            'name' => 'fmp',
            'type_code' => 'FMP',
            'available' => true,
            'active' => true,
            'rate_limit_remaining' => nil,
            'rate_limit_reset' => nil,
            'response_time_ms' => 756
          }
        ]
      }
    else
      # En producción, aquí harías la llamada a la API real
      begin
        # Llamada de ejemplo, reemplazar por la llamada real
        # response = Faraday.get("#{ENV['API_BASE_URL']}/providers/status")
        # data = JSON.parse(response.body)
        # { success: response.status == 200, data: data }
        
        # Por ahora, usaremos datos de muestra
        get_provider_status_mock
      rescue => e
        handle_api_error("Error fetching provider status: #{e.message}", e)
        { success: false, error: e.message, data: [] }
      end
    end
  end
  
  def get_provider_metrics(provider_id_or_name)
    if @use_mock
      # Buscar en los datos de muestra por id o nombre
      provider_data = get_provider_status[:data].find do |provider|
        provider['name'] == provider_id_or_name.to_s ||
        provider['id'].to_s == provider_id_or_name.to_s
      end
      
      # Si encontramos el proveedor, devolvemos sus métricas
      if provider_data
        { success: true, data: provider_data }
      else
        # Si no encontramos el proveedor, devolvemos un error
        { success: false, error: "Provider not found", data: {} }
      end
    else
      # En producción, aquí harías la llamada a la API real
      begin
        # Implementación real
        # response = Faraday.get("#{ENV['API_BASE_URL']}/providers/#{provider_id_or_name}/metrics")
        # data = JSON.parse(response.body)
        # { success: response.status == 200, data: data }
        
        # Por ahora, simulamos con los mismos datos del status
        provider_data = get_provider_status_mock[:data].find do |provider|
          provider['name'] == provider_id_or_name.to_s ||
          provider['id'].to_s == provider_id_or_name.to_s
        end
        
        if provider_data
          { success: true, data: provider_data }
        else
          { success: false, error: "Provider not found", data: {} }
        end
      rescue => e
        handle_api_error("Error fetching provider metrics: #{e.message}", e)
        { success: false, error: e.message, data: {} }
      end
    end
  end
  
  def get_system_metrics
    if @use_mock
      {
        success: true,
        data: {
          'cpu_usage' => 25.5,
          'memory_usage' => 45.2,
          'database_connections' => 10,
          'cache_hit_ratio' => 0.85,
          'active_requests' => 5
        }
      }
    else
      # En producción, aquí harías la llamada a la API real
      begin
        # Implementación real
        get_system_metrics_mock
      rescue => e
        handle_api_error("Error fetching system metrics: #{e.message}", e)
        { success: false, error: e.message, data: {} }
      end
    end
  end
  
  def get_reconciliation_metrics
    if @use_mock
      {
        success: true,
        data: [
          {
            'symbol' => 'AAPL',
            'timeframe' => '1d',
            'total_records' => 365,
            'inconsistencies' => 12,
            'completed_at' => (Time.now - 2.hours).iso8601
          },
          {
            'symbol' => 'MSFT',
            'timeframe' => '1d',
            'total_records' => 365,
            'inconsistencies' => 8,
            'completed_at' => (Time.now - 3.hours).iso8601
          },
          {
            'symbol' => 'GOOG',
            'timeframe' => '1d',
            'total_records' => 365,
            'inconsistencies' => 0,
            'completed_at' => (Time.now - 5.hours).iso8601
          },
          {
            'symbol' => 'AMZN',
            'timeframe' => '1d',
            'total_records' => 365,
            'inconsistencies' => 5,
            'completed_at' => (Time.now - 8.hours).iso8601
          }
        ]
      }
    else
      # En producción, aquí harías la llamada a la API real
      begin
        # Implementación real
        get_reconciliation_metrics_mock
      rescue => e
        handle_api_error("Error fetching reconciliation metrics: #{e.message}", e)
        { success: false, error: e.message, data: [] }
      end
    end
  end
  
  def get_data_quality_metrics
    if @use_mock
      {
        success: true,
        data: {
          providers: [
            { 
              name: 'Alpha Vantage',
              type_code: 'AlphaVantage',
              metrics: {
                completeness: 0.95,
                consistency: 0.98,
                accuracy: 0.97,
                timeliness: 0.99
              }
            },
            { 
              name: 'Yahoo Finance',
              type_code: 'YahooFinance',
              metrics: {
                completeness: 0.92,
                consistency: 0.94,
                accuracy: 0.95,
                timeliness: 0.98
              }
            },
            { 
              name: 'finnhub',
              type_code: 'Finnhub',
              metrics: {
                completeness: 0.98,
                consistency: 0.97,
                accuracy: 0.99,
                timeliness: 0.98
              }
            },
            { 
              name: 'fmp',
              type_code: 'FMP',
              metrics: {
                completeness: 0.91,
                consistency: 0.88,
                accuracy: 0.93,
                timeliness: 0.96
              }
            }
          ],
          symbols_coverage: [
            {
              symbol: 'AAPL',
              coverage: {
                alpha_vantage: 0.95,
                yahoo_finance: 0.93,
                finnhub: 0.96,
                fmp: 0.89
              }
            },
            {
              symbol: 'MSFT',
              coverage: {
                alpha_vantage: 0.94,
                yahoo_finance: 0.92,
                finnhub: 0.95,
                fmp: 0.90
              }
            },
            {
              symbol: 'GOOG',
              coverage: {
                alpha_vantage: 0.96,
                yahoo_finance: 0.94,
                finnhub: 0.97,
                fmp: 0.92
              }
            },
            {
              symbol: 'AMZN',
              coverage: {
                alpha_vantage: 0.93,
                yahoo_finance: 0.91,
                finnhub: 0.94,
                fmp: 0.88
              }
            },
            {
              symbol: 'TSLA',
              coverage: {
                alpha_vantage: 0.92,
                yahoo_finance: 0.90,
                finnhub: 0.93,
                fmp: 0.87
              }
            }
          ]
        }
      }
    else
      # En producción, aquí harías la llamada a la API real
      begin
        # Implementación real
        # response = Faraday.get("#{ENV['API_BASE_URL']}/api/metrics/data_quality")
        # data = JSON.parse(response.body)
        # { success: response.status == 200, data: data }
        
        # Por ahora, devolvemos datos simulados
        get_data_quality_metrics_mock
      rescue => e
        handle_api_error("Error fetching data quality metrics: #{e.message}", e)
        { success: false, error: e.message, data: {} }
      end
    end
  end
  
  private
  
  # Estos métodos son para simular llamadas reales a la API cuando no usamos mock completo
  
  def analyze_asset_mock(symbol, timeframe, include_fundamental)
    {
      success: true,
      data: {
        'symbol' => symbol,
        'timeframe' => timeframe,
        'score' => rand(30..95),
        'technical_score' => rand(30..95),
        'fundamental_score' => include_fundamental ? rand(30..95) : nil,
        'trend_score' => rand(30..95),
        'momentum_score' => rand(30..95),
        'volatility_score' => rand(30..95),
        'volume_score' => rand(30..95),
        'suggested_operation' => ['buy', 'sell', 'hold'].sample,
        'explanation' => "Este es un análisis automático de #{symbol} basado en datos de múltiples proveedores. " + 
                      "El activo muestra una tendencia #{['alcista', 'bajista', 'lateral'].sample} con momentum #{['fuerte', 'débil', 'moderado'].sample}. " +
                      "La volatilidad es #{['alta', 'baja', 'moderada'].sample} y el volumen es #{['alto', 'bajo', 'moderado'].sample}.",
        'strengths' => [
          "Buen momentum en el corto plazo",
          "Tendencia alcista sostenida",
          "Volumen consistente"
        ],
        'weaknesses' => [
          "Alta volatilidad reciente",
          "Resistencia técnica cercana",
          "Divergencia en indicadores"
        ],
        'provider_data' => [
          {
            'name' => 'Alpha Vantage',
            'score' => rand(30..95),
            'technical_score' => rand(30..95),
            'fundamental_score' => include_fundamental ? rand(30..95) : nil,
            'suggested_operation' => ['buy', 'sell', 'hold'].sample
          },
          {
            'name' => 'Yahoo Finance',
            'score' => rand(30..95),
            'technical_score' => rand(30..95),
            'fundamental_score' => include_fundamental ? rand(30..95) : nil,
            'suggested_operation' => ['buy', 'sell', 'hold'].sample
          },
          {
            'name' => 'Polygon.io',
            'score' => rand(30..95),
            'technical_score' => rand(30..95),
            'fundamental_score' => include_fundamental ? rand(30..95) : nil,
            'suggested_operation' => ['buy', 'sell', 'hold'].sample
          }
        ]
      }
    }
  end
  
  def get_historical_data_mock(symbol, timeframe, limit)
    {
      success: true,
      data: {
        'symbol' => symbol,
        'timeframe' => timeframe,
        'data' => generate_historical_data(limit)
      }
    }
  end
  
  def generate_historical_data(limit)
    base_price = rand(50..500)
    current_price = base_price
    
    data = []
    limit.times do |i|
      date = Date.today - (limit - i).days
      # Simulamos movimiento aleatorio de precios
      current_price = current_price * (1 + (rand(-3.0..3.0) / 100.0))
      open = current_price * (1 + (rand(-1.0..1.0) / 100.0))
      high = [open, current_price].max * (1 + (rand(0.0..1.5) / 100.0))
      low = [open, current_price].min * (1 - (rand(0.0..1.5) / 100.0))
      volume = rand(100000..10000000)
      
      data << {
        'timestamp' => date.to_time.to_i,
        'date' => date.to_s,
        'open' => open.round(2),
        'high' => high.round(2),
        'low' => low.round(2),
        'close' => current_price.round(2),
        'volume' => volume
      }
    end
    
    data
  end
  
  def get_provider_status_mock
    {
      success: true,
      data: [
        {
          'name' => 'Alpha Vantage',
          'type_code' => 'AlphaVantage',
          'available' => true,
          'active' => true,
          'rate_limit_remaining' => nil,
          'rate_limit_reset' => nil,
          'response_time_ms' => 856
        },
        {
          'name' => 'Yahoo Finance',
          'type_code' => 'YahooFinance',
          'available' => true,
          'active' => true,
          'rate_limit_remaining' => nil,
          'rate_limit_reset' => nil,
          'response_time_ms' => 1158
        },
        {
          'name' => 'finnhub',
          'type_code' => 'Finnhub',
          'available' => true,
          'active' => true,
          'rate_limit_remaining' => nil,
          'rate_limit_reset' => nil,
          'response_time_ms' => 375
        },
        {
          'name' => 'fmp',
          'type_code' => 'FMP',
          'available' => true,
          'active' => true,
          'rate_limit_remaining' => nil,
          'rate_limit_reset' => nil,
          'response_time_ms' => 756
        }
      ]
    }
  end
  
  def get_system_metrics_mock
    {
      success: true,
      data: {
        'cpu_usage' => 25.5,
        'memory_usage' => 45.2,
        'database_connections' => 10,
        'cache_hit_ratio' => 0.85,
        'active_requests' => 5
      }
    }
  end
  
  def get_reconciliation_metrics_mock
    {
      success: true,
      data: [
        {
          'symbol' => 'AAPL',
          'timeframe' => '1d',
          'total_records' => 365,
          'inconsistencies' => 12,
          'completed_at' => (Time.now - 2.hours).iso8601
        },
        {
          'symbol' => 'MSFT',
          'timeframe' => '1d',
          'total_records' => 365,
          'inconsistencies' => 8,
          'completed_at' => (Time.now - 3.hours).iso8601
        },
        {
          'symbol' => 'GOOG',
          'timeframe' => '1d',
          'total_records' => 365,
          'inconsistencies' => 0,
          'completed_at' => (Time.now - 5.hours).iso8601
        },
        {
          'symbol' => 'AMZN',
          'timeframe' => '1d',
          'total_records' => 365,
          'inconsistencies' => 5,
          'completed_at' => (Time.now - 8.hours).iso8601
        }
      ]
    }
  end
  
  def get_data_quality_metrics_mock
    {
      success: true,
      data: {
        providers: [
          { 
            name: 'Alpha Vantage',
            type_code: 'AlphaVantage',
            metrics: {
              completeness: 0.95,
              consistency: 0.98,
              accuracy: 0.97,
              timeliness: 0.99
            }
          },
          { 
            name: 'Yahoo Finance',
            type_code: 'YahooFinance',
            metrics: {
              completeness: 0.92,
              consistency: 0.94,
              accuracy: 0.95,
              timeliness: 0.98
            }
          },
          { 
            name: 'finnhub',
            type_code: 'Finnhub',
            metrics: {
              completeness: 0.98,
              consistency: 0.97,
              accuracy: 0.99,
              timeliness: 0.98
            }
          },
          { 
            name: 'fmp',
            type_code: 'FMP',
            metrics: {
              completeness: 0.91,
              consistency: 0.88,
              accuracy: 0.93,
              timeliness: 0.96
            }
          }
        ],
        symbols_coverage: [
          {
            symbol: 'AAPL',
            coverage: {
              alpha_vantage: 0.95,
              yahoo_finance: 0.93,
              finnhub: 0.96,
              fmp: 0.89
            }
          },
          {
            symbol: 'MSFT',
            coverage: {
              alpha_vantage: 0.94,
              yahoo_finance: 0.92,
              finnhub: 0.95,
              fmp: 0.90
            }
          },
          {
            symbol: 'GOOG',
            coverage: {
              alpha_vantage: 0.96,
              yahoo_finance: 0.94,
              finnhub: 0.97,
              fmp: 0.92
            }
          },
          {
            symbol: 'AMZN',
            coverage: {
              alpha_vantage: 0.93,
              yahoo_finance: 0.91,
              finnhub: 0.94,
              fmp: 0.88
            }
          },
          {
            symbol: 'TSLA',
            coverage: {
              alpha_vantage: 0.92,
              yahoo_finance: 0.90,
              finnhub: 0.93,
              fmp: 0.87
            }
          }
        ]
      }
    }
  end
end