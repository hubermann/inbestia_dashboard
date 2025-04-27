class ApiClient
  attr_reader :base_url, :timeout, :api_key
  
  def initialize(base_url: nil, timeout: nil, api_key: nil)
    @base_url = base_url || Rails.application.config.inbestia_api_url
    @timeout = timeout || Rails.application.config.inbestia_api_timeout
    @api_key = api_key || Rails.application.config.inbestia_api_key
    
    # Información de inicialización
    Rails.logger.info("ApiClient: Inicializado con URL base: #{@base_url}")
    Rails.logger.info("ApiClient: Timeout configurado: #{@timeout} segundos")
    Rails.logger.info("ApiClient: API key configurada: #{@api_key ? 'Sí' : 'No'}")
  end

  # Métodos específicos para diferentes endpoints
  
  def get_provider_status
    # Usa datos simulados en desarrollo o cuando existe el parámetro de configuración
    mock = use_mock_data?
    Rails.logger.info("ApiClient: Usando datos #{mock ? 'SIMULADOS' : 'REALES'} para provider_status")
    
    if mock
      mock_provider_status
    else
      # Aseguramos usar el path correcto sin /api/v1 porque ya está en la base_url
      response = get('providers/status')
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
      # Aseguramos usar el path correcto sin /api/v1 porque ya está en la base_url
      response = get('metrics/system')
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve system metrics' }
    end
  end
  
  def get_reconciliation_metrics
    if use_mock_data?
      mock_reconciliation_metrics
    else
      # Aseguramos usar el path correcto sin /api/v1 porque ya está en la base_url
      response = get('metrics/reconciliation')
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve reconciliation metrics' }
    end
  end
  
  def get_data_quality_metrics
    if use_mock_data?
      mock_data_quality_metrics
    else
      # Aseguramos usar el path correcto sin /api/v1 porque ya está en la base_url
      response = get('metrics/data_quality')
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
      # Aseguramos usar el path correcto sin /api/v1 porque ya está en la base_url
      response = get('data_quality/comparison', params)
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
      
      # Aseguramos usar el path correcto sin /api/v1 porque ya está en la base_url
      response = get('data_quality/outliers', params)
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve outliers data' }
    end
  end
  
  def get_financial_scores(top_n: 10)
    if use_mock_data?
      mock_financial_scores(top_n)
    else
      params = { limit: top_n }
      # Aseguramos usar el path correcto sin /api/v1 porque ya está en la base_url
      response = get('financial/scores', params)
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve financial scores' }
    end
  end
  
  def get_analyze(symbol:, timeframe: 'daily')
    if use_mock_data?
      mock_analyze(symbol, timeframe)
    else
      Rails.logger.info("ApiClient: Attempting to analyze symbol: #{symbol}")
      Rails.logger.info("ApiClient: Using API URL: #{@base_url}")
      Rails.logger.info("ApiClient: Using API Key: #{@api_key ? 'Present' : 'Missing'}")
      
      body = { symbol: symbol, timeframe: timeframe }
      Rails.logger.info("ApiClient: Request body: #{body.inspect}")
      
      begin
        response = post('analyze', body)
        Rails.logger.info("ApiClient: Analyze Response: #{response.inspect}")
        return { success: true, data: response } if response
        
        { success: false, error: 'Failed to analyze asset' }
      rescue => e
        Rails.logger.error("ApiClient: Error analyzing asset: #{e.class} - #{e.message}")
        Rails.logger.error(e.backtrace.join("\n"))
        { success: false, error: "Error analyzing asset: #{e.message}" }
      end
    end
  end
  
  def get_historical(symbol:, start_date:, end_date:, timeframe: 'daily')
    if use_mock_data?
      # Implementación simulada futura
      { success: false, error: 'Mock data not implemented for historical endpoint' }
    else
      body = { 
        symbol: symbol, 
        start_date: start_date, 
        end_date: end_date, 
        timeframe: timeframe 
      }
      response = post('historical', body)
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to retrieve historical data' }
    end
  end
  
  def get_indicators(symbol:, timeframe: 'daily', indicators: ['sma', 'ema', 'rsi', 'macd', 'bollinger'])
    if use_mock_data?
      # Implementación simulada para indicadores técnicos
      mock_indicators(symbol, timeframe, indicators)
    else
      body = { 
        symbol: symbol, 
        timeframe: timeframe, 
        indicators: indicators 
      }
      response = post('indicators', body)
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to calculate technical indicators' }
    end
  end
  
  def get_compare(symbols:, start_date:, end_date:, timeframe: 'daily')
    if use_mock_data?
      # Implementación simulada futura
      { success: false, error: 'Mock data not implemented for compare endpoint' }
    else
      body = { 
        symbols: symbols, 
        start_date: start_date, 
        end_date: end_date, 
        timeframe: timeframe 
      }
      response = post('compare', body)
      return { success: true, data: response } if response
      
      { success: false, error: 'Failed to compare assets' }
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
      # Aseguramos usar el path correcto sin /api/v1 porque ya está en la base_url
      response = get('info')
      return response if response
      
      { success: false, error: 'Failed to retrieve API info' }
    end
  end
  
  # Métodos HTTP básicos
  
  def get(path, params = {})
    return mock_response_for(path, params) if use_mock_data?
    
    begin
      # Extraemos las partes de la URL base para evitar duplicaciones de path
      uri = URI.parse(base_url)
      base_only = "#{uri.scheme}://#{uri.host}:#{uri.port}"
      
      # Aseguramos que el path incluya /api/v1 correctamente
      if path.start_with?('/api/v1')
        clean_path = path
      elsif path.start_with?('/')
        clean_path = "/api/v1#{path}"
      else
        clean_path = "/api/v1/#{path}"
      end
      
      # Loguear la URL exacta que usaremos
      full_url = "#{base_only}#{clean_path}"
      Rails.logger.info("ApiClient: URL COMPLETA A USAR: #{full_url}")
      
      # Separamos la URL para un mejor diagnóstico
      Rails.logger.info("ApiClient: --- DIAGNÓSTICO DE PETICIÓN ---")
      Rails.logger.info("ApiClient: URL original: #{base_url}#{path}")
      Rails.logger.info("ApiClient: URL corregida: #{full_url}")
      Rails.logger.info("ApiClient: Esquema: #{uri.scheme}")
      Rails.logger.info("ApiClient: Host: #{uri.host}")
      Rails.logger.info("ApiClient: Puerto: #{uri.port}")
      Rails.logger.info("ApiClient: Path: #{clean_path}")
      Rails.logger.info("ApiClient: Parámetros: #{params.inspect}")
      
      # Crear la conexión usando solo la base sin path
      connection = create_connection(base_only)
      Rails.logger.info("ApiClient: Headers de la solicitud:")
      connection.headers.each do |k, v|
        # Ocultar el valor real de la clave API
        header_value = k.downcase == 'authorization' ? "Bearer ****" : v
        Rails.logger.info("ApiClient:   #{k}: #{header_value}")
      end
      
      # Ejecutar la petición con el path completo
      Rails.logger.info("ApiClient: Ejecutando petición GET...")
      response = connection.get(clean_path, params)
      
      # Información detallada sobre la respuesta
      Rails.logger.info("ApiClient: --- DIAGNÓSTICO DE RESPUESTA ---")
      Rails.logger.info("ApiClient: Código de estado: #{response.status}")
      Rails.logger.info("ApiClient: Cabeceras de respuesta:")
      response.headers.each do |k, v|
        Rails.logger.info("ApiClient:   #{k}: #{v}")
      end
      
      # Para respuestas 404, añadir más información
      if response.status == 404
        Rails.logger.error("ApiClient: ERROR 404 - RECURSO NO ENCONTRADO")
        Rails.logger.error("ApiClient: URL solicitada: #{full_url}")
        Rails.logger.error("ApiClient: Contenido de respuesta: #{response.body}")
        Rails.logger.error("ApiClient: --- SUGERENCIAS DE SOLUCIÓN ---")
        Rails.logger.error("ApiClient: 1. Verificar si la URL base es correcta")
        Rails.logger.error("ApiClient: 2. Probar acceder a la API desde fuera del contenedor")
        Rails.logger.error("ApiClient: 3. Verificar que la API esté en ejecución en el host/puerto especificado")
        Rails.logger.error("ApiClient: 4. Revisar si se requiere algún prefijo adicional en la ruta")
      end
      
      if response.success?
        Rails.logger.info("ApiClient: Respuesta exitosa")
        begin
          JSON.parse(response.body)
        rescue JSON::ParserError => e
          Rails.logger.error("ApiClient: Respuesta no es JSON válido: #{e.message}")
          Rails.logger.error("ApiClient: Contenido recibido: #{response.body}")
          raise ApiResponseError, "Respuesta no es JSON válido: #{e.message}"
        end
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

  private
  
  def post(path, body = {})
    return mock_response_for(path, body) if use_mock_data?
    
    begin
      # Extraemos las partes de la URL base para evitar duplicaciones de path
      uri = URI.parse(base_url)
      base_only = "#{uri.scheme}://#{uri.host}:#{uri.port}"
      
      # Aseguramos que el path incluya /api/v1 correctamente
      if path.start_with?('/api/v1')
        clean_path = path
      elsif path.start_with?('/')
        clean_path = "/api/v1#{path}"
      else
        clean_path = "/api/v1/#{path}"
      end
      
      # Loguear la URL exacta que usaremos
      full_url = "#{base_only}#{clean_path}"
      Rails.logger.info("ApiClient: URL COMPLETA POST: #{full_url}")
      
      connection = create_connection(base_only)
      response = connection.post do |req|
        req.url clean_path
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
      # Extraemos las partes de la URL base para evitar duplicaciones de path
      uri = URI.parse(base_url)
      base_only = "#{uri.scheme}://#{uri.host}:#{uri.port}"
      
      # Aseguramos que el path incluya /api/v1 correctamente
      if path.start_with?('/api/v1')
        clean_path = path
      elsif path.start_with?('/')
        clean_path = "/api/v1#{path}"
      else
        clean_path = "/api/v1/#{path}"
      end
      
      # Loguear la URL exacta que usaremos
      full_url = "#{base_only}#{clean_path}"
      Rails.logger.info("ApiClient: URL COMPLETA PATCH: #{full_url}")
      
      connection = create_connection(base_only)
      response = connection.patch do |req|
        req.url clean_path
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
  
  # Actualizado para aceptar una URL base opcional
  def create_connection(url = nil)
    connection_url = url || base_url
    
    # Asegurarnos de usar solo la parte base de la URL (host:puerto)
    uri = URI.parse(connection_url)
    base_only = "#{uri.scheme}://#{uri.host}:#{uri.port}"
    
    Rails.logger.info("ApiClient: CONSTRUYENDO CONEXIÓN A: #{base_only}")
    
    Faraday.new(url: base_only) do |faraday|
      faraday.headers['Content-Type'] = 'application/json'
      
      # Formato de autenticación estándar
      if api_key.present?
        auth_header = "Bearer #{api_key}"
        faraday.headers['Authorization'] = auth_header
        Rails.logger.info("ApiClient: AUTH HEADER: #{auth_header.gsub(api_key, '*****')}")
      else
        Rails.logger.warn("ApiClient: NO API KEY PROVIDED!")
      end
      
      faraday.headers['User-Agent'] = 'inBestia-Dashboard/1.0'
      faraday.request :url_encoded
      faraday.response :logger, Rails.logger, { headers: true, bodies: true } if Rails.env.development?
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
  
  # Métodos para datos simulados (mocks)
  
  def mock_response_for(path, params)
    # Para manejar datos simulados cuando use_mock_data? es true
    Rails.logger.info("ApiClient: Usando respuesta simulada para: #{path}")
    
    return mock_provider_status[:data] if path.include?('providers/status')
    return mock_system_metrics[:data] if path.include?('metrics/system')
    return mock_reconciliation_metrics[:data] if path.include?('metrics/reconciliation')
    return mock_data_quality_metrics[:data] if path.include?('metrics/data_quality')
    return mock_financial_scores(params[:limit] || 10)[:data] if path.include?('financial/scores')
    
    # Para otras rutas, devolver un error
    raise ApiResponseError, "No hay datos de ejemplo disponibles para la ruta: #{path}"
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
        'cpu_usage' => rand(5..40) / 100.0,
        'memory_usage' => rand(10..60) / 100.0,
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
    {
      success: true,
      data: {
        'symbol' => symbol,
        'timeframe' => timeframe,
        'data_points' => [
          # Simulación de datos de comparación entre proveedores
          {
            'date' => (Date.today - 5.days).strftime('%Y-%m-%d'),
            'providers' => {
              'alpha_vantage' => { 'close' => 175.23, 'volume' => 8500000, 'is_outlier' => false },
              'yahoo_finance' => { 'close' => 175.20, 'volume' => 8490000, 'is_outlier' => false },
              'polygon' => { 'close' => 175.25, 'volume' => 8510000, 'is_outlier' => false }
            },
            'reconciled' => { 'close' => 175.23, 'volume' => 8500000 }
          },
          {
            'date' => (Date.today - 4.days).strftime('%Y-%m-%d'),
            'providers' => {
              'alpha_vantage' => { 'close' => 176.45, 'volume' => 9100000, 'is_outlier' => false },
              'yahoo_finance' => { 'close' => 176.40, 'volume' => 9000000, 'is_outlier' => false },
              'polygon' => { 'close' => 176.50, 'volume' => 9200000, 'is_outlier' => false }
            },
            'reconciled' => { 'close' => 176.45, 'volume' => 9100000 }
          },
          {
            'date' => (Date.today - 3.days).strftime('%Y-%m-%d'),
            'providers' => {
              'alpha_vantage' => { 'close' => 178.30, 'volume' => 10200000, 'is_outlier' => false },
              'yahoo_finance' => { 'close' => 178.25, 'volume' => 10100000, 'is_outlier' => false },
              'polygon' => { 'close' => 178.35, 'volume' => 10300000, 'is_outlier' => false }
            },
            'reconciled' => { 'close' => 178.30, 'volume' => 10200000 }
          }
        ]
      }
    }
  end
  
  def mock_outliers(symbol, timeframe)
    symbols = symbol ? [symbol] : ['AAPL', 'MSFT', 'GOOG', 'AMZN', 'TSLA']
    
    outliers = []
    
    symbols.each do |sym|
      # Generar entre 1 y 3 outliers por símbolo
      num_outliers = rand(1..3)
      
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
  
  def mock_indicators(symbol, timeframe, indicators)
    # Generar datos simulados para los indicadores solicitados
    data = {}
    
    if indicators.include?('ema')
      # Generar 20 días de datos para EMA
      ema_values = []
      base_price = 100.0  # Precio base para la simulación
      
      # Generar valores reales para los 20 días
      20.times do
        # Simular una tendencia alcista con algo de volatilidad
        change = rand(-2.0..2.0)
        base_price += change
        ema_values << base_price
      end
      
      data['ema'] = ema_values
    end
    
    if indicators.include?('sma')
      # Generar 20 días de datos para SMA
      sma_values = []
      base_price = 100.0  # Precio base para la simulación
      
      # Generar valores reales para los 20 días
      20.times do
        # Simular una tendencia alcista con algo de volatilidad
        change = rand(-2.0..2.0)
        base_price += change
        sma_values << base_price
      end
      
      data['sma'] = sma_values
    end
    
    if indicators.include?('rsi')
      # Generar 20 días de datos para RSI
      rsi_values = []
      
      # Generar valores reales para los 20 días
      20.times do
        # Simular valores de RSI entre 30 y 70
        rsi_values << rand(30.0..70.0)
      end
      
      data['rsi'] = rsi_values
    end

    if indicators.include?('bollinger_bands')
      bb_values = []
      base_price = 100.0
      
      20.times do
        # Simula una banda con algo de volatilidad
        change = rand(-1.5..1.5)
        base_price += change
        bb_values << base_price
      end
      
      data['bollinger_bands'] = bb_values
    end
    
    { success: true, data: data }
  end

  def mock_analyze(symbol, timeframe)
    # Generar datos simulados realistas
    current_price = case symbol
                   when 'BTC' then rand(40000..45000)
                   when 'ETH' then rand(2000..2500)
                   when 'AAPL' then rand(170..180)
                   when 'MSFT' then rand(340..360)
                   when 'GOOG' then rand(130..150)
                   else rand(50..500)
                   end

    change_percent = (rand(-5.0..5.0)).round(2)
    volume = case symbol
             when 'BTC' then rand(20000..30000)
             when 'ETH' then rand(100000..150000)
             when 'AAPL' then rand(50000000..70000000)
             when 'MSFT' then rand(20000000..30000000)
             when 'GOOG' then rand(15000000..25000000)
             else rand(1000000..5000000)
             end

    {
      success: true,
      data: {
        'symbol' => symbol,
        'price' => current_price,
        'change_percent' => change_percent,
        'volume' => volume,
        'last_updated' => Time.now.iso8601,
        'timeframe' => timeframe,
        'market_cap' => case symbol
                        when 'BTC' then rand(800000000000..900000000000)
                        when 'ETH' then rand(200000000000..300000000000)
                        when 'AAPL' then rand(2500000000000..3000000000000)
                        when 'MSFT' then rand(2000000000000..2500000000000)
                        when 'GOOG' then rand(1500000000000..2000000000000)
                        else rand(10000000000..100000000000)
                        end,
        'high_24h' => current_price * (1 + rand(0.01..0.05)),
        'low_24h' => current_price * (1 - rand(0.01..0.05)),
        'open_24h' => current_price * (1 + rand(-0.02..0.02)),
        'close_24h' => current_price,
        'provider' => ['alpha_vantage', 'yahoo_finance', 'polygon'].sample
      }
    }
  end
end