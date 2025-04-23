class ApiClient
  attr_reader :base_url, :timeout
  
  def initialize(base_url: nil, timeout: nil)
    @base_url = base_url || Rails.configuration.inbestia_api_url
    @timeout = timeout || Rails.configuration.inbestia_api_timeout
  end
  
  def get_provider_status
    # Placeholder - implementar llamada real a la API
    # En desarrollo/prueba, podemos devolver datos de ejemplo
    
    if Rails.env.development? || Rails.env.test?
      mock_provider_status
    else
      response = get('/api/v1/providers/status')
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve provider status' }
    end
  end
  
  def get_system_metrics
    # Placeholder - implementar llamada real a la API
    if Rails.env.development? || Rails.env.test?
      mock_system_metrics
    else
      response = get('/api/v1/metrics/system')
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve system metrics' }
    end
  end
  
  def get_reconciliation_metrics
    # Placeholder - implementar llamada real a la API
    if Rails.env.development? || Rails.env.test?
      mock_reconciliation_metrics
    else
      response = get('/api/v1/metrics/reconciliation')
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve reconciliation metrics' }
    end
  end
  
  private
  
  def get(path, params = {})
    connection = create_connection
    response = connection.get(path, params)
    
    if response.success?
      JSON.parse(response.body)
    else
      Rails.logger.error("API request failed: #{response.status} - #{response.body}")
      nil
    end
  rescue Faraday::Error => e
    Rails.logger.error("API request failed: #{e.message}")
    nil
  end
  
  def create_connection
    Faraday.new(url: base_url) do |faraday|
      faraday.headers['Content-Type'] = 'application/json'
      faraday.request :url_encoded
      faraday.adapter Faraday.default_adapter
      faraday.options.timeout = timeout
    end
  end
  
  # Métodos para datos de ejemplo en desarrollo/prueba
  
  def mock_provider_status
    {
      success: true,
      data: [
        {
          'name' => 'Alpha Vantage',
          'type' => 'alpha_vantage',
          'available' => true,
          'active' => true,
          'rate_limit_remaining' => 450,
          'rate_limit_reset' => (Time.now + 1.hour).to_i,
          'response_time_ms' => 350
        },
        {
          'name' => 'Yahoo Finance',
          'type' => 'yahoo_finance',
          'available' => true,
          'active' => true,
          'rate_limit_remaining' => 85,
          'rate_limit_reset' => (Time.now + 1.hour).to_i,
          'response_time_ms' => 280
        },
        {
          'name' => 'Polygon.io',
          'type' => 'polygon',
          'available' => false,
          'active' => true,
          'rate_limit_remaining' => 0,
          'rate_limit_reset' => (Time.now + 2.hours).to_i,
          'response_time_ms' => 500
        }
      ]
    }
  end
  
  def mock_system_metrics
    {
      success: true,
      data: {
        'cpu_usage' => rand(10..80) / 100.0,
        'memory_usage' => rand(20..90) / 100.0,
        'database_connections' => rand(1..20),
        'cache_hit_ratio' => rand(60..95) / 100.0,
        'active_requests' => rand(0..15)
      }
    }
  end
  
  def mock_reconciliation_metrics
    {
      success: true,
      data: [
        {
          'symbol' => 'AAPL',
          'timeframe' => 'daily',
          'total_records' => rand(100..1000),
          'inconsistencies' => rand(5..20),
          'completed_at' => (Time.now - rand(1..60).minutes).iso8601
        },
        {
          'symbol' => 'MSFT',
          'timeframe' => 'daily',
          'total_records' => rand(100..1000),
          'inconsistencies' => rand(5..20),
          'completed_at' => (Time.now - rand(1..60).minutes).iso8601
        },
        {
          'symbol' => 'GOOG',
          'timeframe' => 'daily',
          'total_records' => rand(100..1000),
          'inconsistencies' => rand(5..20),
          'completed_at' => (Time.now - rand(1..60).minutes).iso8601
        },
        {
          'symbol' => 'AMZN',
          'timeframe' => 'daily',
          'total_records' => rand(100..1000),
          'inconsistencies' => rand(5..20),
          'completed_at' => (Time.now - rand(1..60).minutes).iso8601
        },
        {
          'symbol' => 'TSLA',
          'timeframe' => 'daily',
          'total_records' => rand(100..1000),
          'inconsistencies' => rand(5..20),
          'completed_at' => (Time.now - rand(1..60).minutes).iso8601
        }
      ]
    }
  end
end
