class ApiClient
  def initialize
    @use_mock = Rails.application.config.respond_to?(:use_mock_api) && Rails.application.config.use_mock_api
  end
  
  def get_provider_status
    if @use_mock
      {
        success: true,
        data: [
          {
            'name' => 'Alpha Vantage',
            'available' => true,
            'uptime' => 99.8,
            'response_time_ms' => 195,
            'success_rate' => 98.5,
            'rate_limit_used' => 432,
            'rate_limit_max' => 500,
            'rate_limit_remaining' => 68,
            'rate_limit_reset' => (Time.now + 15.minutes).to_i
          },
          {
            'name' => 'Yahoo Finance',
            'available' => true,
            'uptime' => 97.2,
            'response_time_ms' => 250,
            'success_rate' => 92.3,
            'rate_limit_used' => 225,
            'rate_limit_max' => 500,
            'rate_limit_remaining' => 275,
            'rate_limit_reset' => (Time.now + 30.minutes).to_i
          },
          {
            'name' => 'Polygon.io',
            'available' => false,
            'uptime' => 0,
            'response_time_ms' => 0,
            'success_rate' => 0,
            'rate_limit_used' => 0,
            'rate_limit_max' => 1000,
            'rate_limit_remaining' => 0,
            'rate_limit_reset' => nil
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
        Rails.logger.error("Error fetching provider status: #{e.message}")
        { success: false, error: e.message, data: [] }
      end
    end
  end
  
  def get_system_metrics
    if @use_mock
      {
        success: true,
        data: {
          'cpu_usage' => 45.3,
          'memory_usage' => 62.8,
          'database_connections' => 24,
          'cache_hit_ratio' => 0.825
        }
      }
    else
      # En producción, aquí harías la llamada a la API real
      begin
        # Implementación real
        get_system_metrics_mock
      rescue => e
        Rails.logger.error("Error fetching system metrics: #{e.message}")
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
        Rails.logger.error("Error fetching reconciliation metrics: #{e.message}")
        { success: false, error: e.message, data: [] }
      end
    end
  end
  
  private
  
  # Estos métodos son para simular llamadas reales a la API cuando no usamos mock completo
  def get_provider_status_mock
    {
      success: true,
      data: [
        {
          'name' => 'Alpha Vantage',
          'available' => true,
          'uptime' => 99.8,
          'response_time_ms' => 195,
          'success_rate' => 98.5,
          'rate_limit_used' => 432,
          'rate_limit_max' => 500,
          'rate_limit_remaining' => 68,
          'rate_limit_reset' => (Time.now + 15.minutes).to_i
        },
        {
          'name' => 'Yahoo Finance',
          'available' => true,
          'uptime' => 97.2,
          'response_time_ms' => 250,
          'success_rate' => 92.3,
          'rate_limit_used' => 225,
          'rate_limit_max' => 500,
          'rate_limit_remaining' => 275,
          'rate_limit_reset' => (Time.now + 30.minutes).to_i
        },
        {
          'name' => 'Polygon.io',
          'available' => false,
          'uptime' => 0,
          'response_time_ms' => 0,
          'success_rate' => 0,
          'rate_limit_used' => 0,
          'rate_limit_max' => 1000,
          'rate_limit_remaining' => 0,
          'rate_limit_reset' => nil
        }
      ]
    }
  end
  
  def get_system_metrics_mock
    {
      success: true,
      data: {
        'cpu_usage' => 45.3,
        'memory_usage' => 62.8,
        'database_connections' => 24,
        'cache_hit_ratio' => 0.825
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
end