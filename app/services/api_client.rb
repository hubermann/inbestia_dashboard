class ApiClient
  attr_reader :base_url, :timeout, :api_key
  
  def initialize(base_url: nil, timeout: nil, api_key: nil)
    @base_url = base_url || Rails.application.config.inbestia_api_url
    @timeout = timeout || Rails.application.config.inbestia_api_timeout
    @api_key = api_key || Rails.application.config.inbestia_api_key
  end
  
  def get_provider_status
    # Usa datos simulados en desarrollo o cuando existe el parámetro de configuración
    mock = use_mock_data?
    Rails.logger.info("ApiClient: Usando datos #{mock ? 'SIMULADOS' : 'REALES'} para provider_status")
    
    if mock
      mock_provider_status
    else
      response = get('/providers/status')
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve provider status' }
    end
  end
  
  def get_system_metrics
    mock = use_mock_data?
    Rails.logger.info("ApiClient: Usando datos #{mock ? 'SIMULADOS' : 'REALES'} para system_metrics")
    
    if mock
      mock_system_metrics
    else
      response = get('/metrics/system')
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve system metrics' }
    end
  end
  
  def get_reconciliation_metrics
    if use_mock_data?
      mock_reconciliation_metrics
    else
      response = get('/metrics/reconciliation')
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve reconciliation metrics' }
    end
  end
  
  def get_data_quality_metrics
    if use_mock_data?
      mock_data_quality_metrics
    else
      response = get('/metrics/data_quality')
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve data quality metrics' }
    end
  end
  
  def get_provider_comparison(symbol:, start_date:, end_date:, timeframe: 'daily')
    if use_mock_data?
      mock_provider_comparison(symbol, timeframe)
    else
      params = {
        symbol: symbol,
        start_date: start_date,
        end_date: end_date,
        timeframe: timeframe
      }
      response = get('/data_quality/comparison', params)
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve provider comparison data' }
    end
  end
  
  def get_outliers(symbol: nil, start_date: nil, end_date: nil, timeframe: 'daily')
    if use_mock_data?
      mock_outliers(symbol, timeframe)
    else
      params = {}
      params[:symbol] = symbol if symbol
      params[:start_date] = start_date if start_date
      params[:end_date] = end_date if end_date
      params[:timeframe] = timeframe if timeframe
      
      response = get('/data_quality/outliers', params)
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve outliers data' }
    end
  end
  
  def get_financial_scores(top_n: 10)
    if use_mock_data?
      mock_financial_scores(top_n)
    else
      params = { limit: top_n }
      response = get('/financial/scores', params)
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve financial scores' }
    end
  end
  
  def get_info
    if use_mock_data?
      # Respuesta simulada para información de la API
      {
        'version' => '1.0.0',
        'status' => 'ok',
        'environment' => Rails.env,
        'providers' => ['alpha_vantage', 'yahoo_finance', 'polygon'],
        'server_time' => Time.now.iso8601
      }
    else
      response = get('/info')
      return response if response
      
      { success: false, error: 'Failed to retrieve API info' }
    end
  end
  
  private
  
  def get(path, params = {})
    return mock_response_for(path, params) if use_mock_data?
    
    begin
      Rails.logger.info("ApiClient: Realizando solicitud GET a #{base_url}#{path}")
      Rails.logger.info("ApiClient: Con parámetros: #{params.inspect}")
      Rails.logger.info("ApiClient: API Key utilizada: #{api_key ? '******' + api_key[-6..-1] : 'ninguna'}")
      
      connection = create_connection
      Rails.logger.info("ApiClient: Headers de la solicitud: #{connection.headers.inspect}")
      response = connection.get(path, params)
      
      # Imprimir todos los detalles de la respuesta
      Rails.logger.info("ApiClient: Respuesta status: #{response.status}")
      Rails.logger.info("ApiClient: Respuesta headers: #{response.headers.inspect}")
      Rails.logger.info("ApiClient: Respuesta body: #{response.body}")
      
      if response.success?
        Rails.logger.info("ApiClient: Respuesta exitosa (status #{response.status})")
        JSON.parse(response.body)
      else
        error_message = "API request failed: #{response.status} - #{response.body}"
        Rails.logger.error(error_message)
        raise ApiResponseError, "Error #{response.status}: #{extract_error_message(response.body)}"
      end
    rescue Faraday::TimeoutError, Faraday::ConnectionFailed => e
      error_message = "API connection failed: #{e.message}"
      Rails.logger.error(error_message)
      raise ApiConnectionError, error_message
    rescue JSON::ParserError => e
      error_message = "API returned invalid JSON: #{e.message}"
      Rails.logger.error(error_message)
      raise ApiResponseError, error_message
    rescue Faraday::Error => e
      error_message = "API request failed: #{e.message}"
      Rails.logger.error(error_message)
      raise ApiConnectionError, error_message
    end
  end
  
  def post(path, body = {})
    return mock_response_for(path, body) if use_mock_data?
    
    begin
      connection = create_connection
      response = connection.post do |req|
        req.url path
        req.headers['Content-Type'] = 'application/json'
        req.body = body.to_json
      end
      
      if response.success?
        JSON.parse(response.body)
      else
        error_message = "API request failed: #{response.status} - #{response.body}"
        Rails.logger.error(error_message)
        raise ApiResponseError, "Error #{response.status}: #{extract_error_message(response.body)}"
      end
    rescue Faraday::TimeoutError, Faraday::ConnectionFailed => e
      error_message = "API connection failed: #{e.message}"
      Rails.logger.error(error_message)
      raise ApiConnectionError, error_message
    rescue JSON::ParserError => e
      error_message = "API returned invalid JSON: #{e.message}"
      Rails.logger.error(error_message)
      raise ApiResponseError, error_message
    rescue Faraday::Error => e
      error_message = "API request failed: #{e.message}"
      Rails.logger.error(error_message)
      raise ApiConnectionError, error_message
    end
  end
  
  def patch(path, body = {})
    return mock_response_for(path, body) if use_mock_data?
    
    begin
      connection = create_connection
      response = connection.patch do |req|
        req.url path
        req.headers['Content-Type'] = 'application/json'
        req.body = body.to_json
      end
      
      if response.success?
        JSON.parse(response.body)
      else
        error_message = "API request failed: #{response.status} - #{response.body}"
        Rails.logger.error(error_message)
        raise ApiResponseError, "Error #{response.status}: #{extract_error_message(response.body)}"
      end
    rescue Faraday::TimeoutError, Faraday::ConnectionFailed => e
      error_message = "API connection failed: #{e.message}"
      Rails.logger.error(error_message)
      raise ApiConnectionError, error_message
    rescue JSON::ParserError => e
      error_message = "API returned invalid JSON: #{e.message}"
      Rails.logger.error(error_message)
      raise ApiResponseError, error_message
    rescue Faraday::Error => e
      error_message = "API request failed: #{e.message}"
      Rails.logger.error(error_message)
      raise ApiConnectionError, error_message
    end
  end
  
  def create_connection
    Faraday.new(url: base_url) do |faraday|
      faraday.headers['Content-Type'] = 'application/json'
      
      # Formato de autenticación estándar
      faraday.headers['Authorization'] = "Bearer #{api_key}" if api_key.present?
      
      faraday.headers['User-Agent'] = 'inBestia-Dashboard/1.0'
      faraday.request :url_encoded
      faraday.response :logger, Rails.logger, { headers: true, bodies: false } if Rails.env.development?
      faraday.adapter Faraday.default_adapter
      faraday.options.timeout = timeout
      faraday.options.open_timeout = 5 # 5 segundos para la conexión inicial
    end
  end
  
  def use_mock_data?
    use_mock = !!Rails.application.config.use_mock_api
    Rails.logger.debug("ApiClient: Use mock data? #{use_mock} (configuración: #{Rails.application.config.use_mock_api})")
    use_mock
  end
  
  def extract_error_message(response_body)
    begin
      parsed = JSON.parse(response_body)
      return parsed['error'] || parsed['message'] || 'Unknown error'
    rescue JSON::ParserError
      return response_body.to_s.truncate(100)
    end
  end
  
  def mock_response_for(path, params)
    # Para manejar datos simulados cuando use_mock_data? es true
    # Este método sería implementado en una versión más completa
    # Por ahora simplemente redirige a los métodos mock existentes
    
    return mock_provider_status[:data] if path.include?('providers/status')
    return mock_system_metrics[:data] if path.include?('metrics/system')
    return mock_reconciliation_metrics[:data] if path.include?('metrics/reconciliation')
    return mock_data_quality_metrics[:data] if path.include?('metrics/data_quality')
    
    # Para otras rutas, devolver un error
    raise ApiResponseError, "No hay datos de ejemplo disponibles para la ruta: #{path}"
  end
  
  # Métodos para datos de ejemplo en desarrollo/prueba
  # Estos métodos generan datos simulados para usar durante el desarrollo
  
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
  
  def mock_data_quality_metrics
    {
      success: true,
      data: {
        'providers' => [
          {
            'name' => 'Alpha Vantage',
            'type' => 'alpha_vantage',
            'metrics' => {
              'completeness' => rand(80..98) / 100.0,
              'consistency' => rand(85..98) / 100.0,
              'accuracy' => rand(90..99) / 100.0,
              'timeliness' => rand(70..95) / 100.0
            }
          },
          {
            'name' => 'Yahoo Finance',
            'type' => 'yahoo_finance',
            'metrics' => {
              'completeness' => rand(80..98) / 100.0,
              'consistency' => rand(85..98) / 100.0,
              'accuracy' => rand(90..99) / 100.0,
              'timeliness' => rand(70..95) / 100.0
            }
          },
          {
            'name' => 'Polygon.io',
            'type' => 'polygon',
            'metrics' => {
              'completeness' => rand(80..98) / 100.0,
              'consistency' => rand(85..98) / 100.0,
              'accuracy' => rand(90..99) / 100.0,
              'timeliness' => rand(70..95) / 100.0
            }
          }
        ],
        'symbols_coverage' => [
          {
            'symbol' => 'AAPL',
            'coverage' => {
              'alpha_vantage' => rand(90..100) / 100.0,
              'yahoo_finance' => rand(90..100) / 100.0,
              'polygon' => rand(90..100) / 100.0
            }
          },
          {
            'symbol' => 'MSFT',
            'coverage' => {
              'alpha_vantage' => rand(90..100) / 100.0,
              'yahoo_finance' => rand(90..100) / 100.0,
              'polygon' => rand(90..100) / 100.0
            }
          },
          {
            'symbol' => 'GOOG',
            'coverage' => {
              'alpha_vantage' => rand(90..100) / 100.0,
              'yahoo_finance' => rand(90..100) / 100.0,
              'polygon' => rand(90..100) / 100.0
            }
          }
        ]
      }
    }
  end
  
  def mock_provider_comparison(symbol, timeframe)
    # Generar datos de ejemplo para comparación entre proveedores
    start_date = Date.today - 30.days
    end_date = Date.today
    
    data_points = []
    current_date = start_date
    
    # Para generar datos más realistas, usamos un punto base que evoluciona
    base_price = case symbol
                 when 'AAPL' then 175.0
                 when 'MSFT' then 350.0
                 when 'GOOG' then 140.0
                 when 'AMZN' then 130.0
                 when 'TSLA' then 220.0
                 else 100.0
                 end
    
    # Simular evolución diaria del precio
    while current_date <= end_date
      # Saltar fines de semana
      if current_date.wday == 0 || current_date.wday == 6
        current_date = current_date + 1.day
        next
      end
      
      date_str = current_date.strftime('%Y-%m-%d')
      
      # Simular variación aleatoria pero realista para cada proveedor
      alpha_variation = rand(-2.0..2.0)
      yahoo_variation = rand(-1.5..1.5)
      polygon_variation = rand(-1.0..1.0)
      
      # A veces simular un outlier
      if rand < 0.1 # 10% de probabilidad de outlier
        case rand(3)
        when 0
          alpha_variation = rand(5.0..10.0) * (rand < 0.5 ? 1 : -1)
        when 1
          yahoo_variation = rand(5.0..10.0) * (rand < 0.5 ? 1 : -1)
        when 2
          polygon_variation = rand(5.0..10.0) * (rand < 0.5 ? 1 : -1)
        end
      end
      
      # Calcular precios para cada proveedor
      alpha_price = base_price + alpha_variation
      yahoo_price = base_price + yahoo_variation
      polygon_price = base_price + polygon_variation
      
      # Crear precio reconciliado (promedio o mediana)
      prices = [alpha_price, yahoo_price, polygon_price].sort
      reconciled_price = prices[1] # mediana
      
      data_points << {
        'date' => date_str,
        'providers' => {
          'alpha_vantage' => {
            'close' => alpha_price.round(2),
            'volume' => rand(1000000..10000000),
            'is_outlier' => alpha_variation.abs > 5.0
          },
          'yahoo_finance' => {
            'close' => yahoo_price.round(2),
            'volume' => rand(1000000..10000000),
            'is_outlier' => yahoo_variation.abs > 5.0
          },
          'polygon' => {
            'close' => polygon_price.round(2),
            'volume' => rand(1000000..10000000),
            'is_outlier' => polygon_variation.abs > 5.0
          }
        },
        'reconciled' => {
          'close' => reconciled_price.round(2),
          'volume' => rand(1000000..10000000)
        }
      }
      
      # Actualizar precio base para el siguiente día (tendencia suave)
      base_price = reconciled_price + (rand(-1.0..1.0))
      current_date = current_date + 1.day
    end
    
    {
      success: true,
      data: {
        'symbol' => symbol,
        'timeframe' => timeframe,
        'data_points' => data_points
      }
    }
  end
  
  def mock_outliers(symbol, timeframe)
    symbols = symbol ? [symbol] : ['AAPL', 'MSFT', 'GOOG', 'AMZN', 'TSLA']
    
    outliers = []
    
    symbols.each do |sym|
      # Generar entre 1 y 5 outliers por símbolo
      num_outliers = rand(1..5)
      
      num_outliers.times do
        # Fecha aleatoria en los últimos 30 días
        date = (Date.today - rand(1..30).days).strftime('%Y-%m-%d')
        
        # Proveedor aleatorio
        provider = ['alpha_vantage', 'yahoo_finance', 'polygon'].sample
        
        # Tipo de outlier aleatorio
        outlier_type = ['price_spike', 'volume_anomaly', 'missing_data', 'incorrect_adjustment'].sample
        
        # Determinar severidad
        severity = case outlier_type
                  when 'price_spike' then rand(5..20)
                  when 'volume_anomaly' then rand(200..500)
                  when 'missing_data' then rand(1..3)
                  when 'incorrect_adjustment' then rand(3..10)
                  end
        
        # Determinar impacto estimado
        impact = case outlier_type
                when 'price_spike' then "#{rand(1..5).round(2)}% error en precio de cierre"
                when 'volume_anomaly' then "#{rand(10..50).round}% desviación en volumen"
                when 'missing_data' then "#{rand(1..3)} puntos de datos faltantes"
                when 'incorrect_adjustment' then "Ajuste incorrecto por split/dividendo"
                end
        
        outliers << {
          'symbol' => sym,
          'date' => date,
          'timeframe' => timeframe,
          'provider' => provider,
          'outlier_type' => outlier_type,
          'severity' => severity,
          'impact' => impact,
          'resolved' => [true, false].sample
        }
      end
    end
    
    {
      success: true,
      data: outliers
    }
  end
  
  def mock_financial_scores(limit = 10)
    symbols = ['AAPL', 'MSFT', 'GOOG', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX', 'PYPL', 'ADBE', 'INTC', 'CSCO', 'PEP', 'CMCSA', 'AVGO']
    
    scores = symbols.first(limit).map do |symbol|
      # Puntuación inBestia total (1-100)
      total_score = rand(30..95)
      
      # Componentes individuales (1-10)
      trend_score = rand(1..10)
      momentum_score = rand(1..10)
      volatility_score = rand(1..10)
      liquidity_score = rand(1..10)
      valuation_score = rand(1..10)
      
      {
        'symbol' => symbol,
        'name' => case symbol
                  when 'AAPL' then 'Apple Inc.'
                  when 'MSFT' then 'Microsoft Corporation'
                  when 'GOOG' then 'Alphabet Inc.'
                  when 'AMZN' then 'Amazon.com Inc.'
                  when 'TSLA' then 'Tesla, Inc.'
                  when 'META' then 'Meta Platforms, Inc.'
                  when 'NVDA' then 'NVIDIA Corporation'
                  when 'NFLX' then 'Netflix, Inc.'
                  when 'PYPL' then 'PayPal Holdings, Inc.'
                  when 'ADBE' then 'Adobe Inc.'
                  when 'INTC' then 'Intel Corporation'
                  when 'CSCO' then 'Cisco Systems, Inc.'
                  when 'PEP' then 'PepsiCo, Inc.'
                  when 'CMCSA' then 'Comcast Corporation'
                  when 'AVGO' then 'Broadcom Inc.'
                  else 'Unknown Company'
                  end,
        'total_score' => total_score,
        'components' => {
          'trend' => trend_score,
          'momentum' => momentum_score,
          'volatility' => volatility_score,
          'liquidity' => liquidity_score,
          'valuation' => valuation_score
        },
        'price' => case symbol
                   when 'AAPL' then rand(170..180)
                   when 'MSFT' then rand(340..360)
                   when 'GOOG' then rand(130..150)
                   when 'AMZN' then rand(120..140)
                   when 'TSLA' then rand(210..230)
                   when 'META' then rand(450..470)
                   when 'NVDA' then rand(800..900)
                   when 'NFLX' then rand(580..620)
                   when 'PYPL' then rand(60..70)
                   when 'ADBE' then rand(480..520)
                   when 'INTC' then rand(30..35)
                   when 'CSCO' then rand(45..50)
                   when 'PEP' then rand(170..180)
                   when 'CMCSA' then rand(38..42)
                   when 'AVGO' then rand(1200..1300)
                   else rand(50..500)
                   end,
        'change_percent' => (rand(-5.0..5.0)).round(2),
        'last_updated' => (Time.now - rand(1..24).hours).iso8601
      }
    end
    
    # Ordenar por puntuación total (mayor a menor)
    sorted_scores = scores.sort_by { |score| -score['total_score'] }
    
    {
      success: true,
      data: sorted_scores
    }
  end
end
