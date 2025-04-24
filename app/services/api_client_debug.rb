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
  
  # Métodos existentes...
  
  def get(path, params = {})
    return mock_response_for(path, params) if use_mock_data?
    
    begin
      # Limpiar la base_url y el path para evitar problemas con slashes
      clean_base_url = base_url.chomp('/')
      clean_path = path.start_with?('/') ? path : "/#{path}"

      # Construir la URL completa
      full_url = "#{clean_base_url}#{clean_path}"
      
      # Separamos la URL para un mejor diagnóstico
      uri = URI.parse(full_url)
      
      Rails.logger.info("ApiClient: --- DIAGNÓSTICO DE PETICIÓN ---")
      Rails.logger.info("ApiClient: URL original: #{base_url}#{path}")
      Rails.logger.info("ApiClient: URL limpia: #{full_url}")
      Rails.logger.info("ApiClient: Esquema: #{uri.scheme}")
      Rails.logger.info("ApiClient: Host: #{uri.host}")
      Rails.logger.info("ApiClient: Puerto: #{uri.port}")
      Rails.logger.info("ApiClient: Path: #{uri.path}")
      Rails.logger.info("ApiClient: Parámetros: #{params.inspect}")
      
      # Prueba 1: Verificar resolución del host (solo para nombres, no IPs)
      unless uri.host =~ /^\d+\.\d+\.\d+\.\d+$/
        Rails.logger.info("ApiClient: Verificando resolución del host...")
        begin
          resolved_ip = Resolv.getaddress(uri.host)
          Rails.logger.info("ApiClient: Host resuelto a IP: #{resolved_ip}")
        rescue Resolv::ResolvError => e
          Rails.logger.warn("ApiClient: No se pudo resolver el host: #{e.message}")
        end
      end
      
      # Prueba 2: Información de cabecera completa
      Rails.logger.info("ApiClient: Cabeceras completas:")
      connection = create_connection(clean_base_url)
      connection.headers.each do |k, v|
        # Ocultar el valor real de la clave API
        header_value = k.downcase == 'authorization' ? "Bearer ****" : v
        Rails.logger.info("ApiClient:   #{k}: #{header_value}")
      end
      
      # Ejecutar la petición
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

  # Resto de métodos...

  def create_connection(url = nil)
    connection_url = url || base_url
    Faraday.new(url: connection_url) do |faraday|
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

  # Resto del código...
end