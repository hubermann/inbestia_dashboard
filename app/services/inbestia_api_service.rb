require 'cgi'
require 'net/http'
require 'timeout'

class InbestiaApiService
    include Singleton
    
    def initialize
    @base_url = Rails.application.config.inbestia_api_url
    @api_key = Rails.application.config.inbestia_api_key
    @timeout = Rails.application.config.inbestia_api_timeout || 5  # Reducido de 30 a 5 segundos
    @read_timeout = 3  # Timeout de lectura agresivo
    @open_timeout = 2  # Timeout de conexión agresivo
    Rails.logger.info "API Service initialized with URL: #{@base_url}, timeout: #{@timeout}s"
    end
    
    def get_system_metrics
      response = get('api/v1/metrics/system')
      
      # Si la API no está disponible, devolver datos mock
      if response.is_a?(Hash) && (response[:error] || response["error"])
        Rails.logger.info "API unavailable, returning mock system metrics"
        return {
          'cpu_usage' => rand(20..80),
          'memory_usage' => rand(30..90),
          'database_connections' => rand(5..25),
          'disk_usage' => rand(40..95),
          'timestamp' => Time.current.iso8601
        }
      end
      
      response
    end
    
    def get_providers_status
      Rails.logger.info "Making API request to: #{@base_url}/api/v1/providers/status"
      
      begin
        response = get('api/v1/providers/status')
        
        # Log raw response for debugging
        Rails.logger.info "API raw response: #{response.inspect}"
        
        # Handle error responses
        if response.is_a?(Hash) && (response[:error] || response["error"])
          Rails.logger.error "API error: #{response[:error] || response["error"]}"
          Rails.logger.info "API unavailable, returning mock provider status"
          return [
            {
              'name' => 'Alpha Vantage',
              'status' => 'operational',
              'api_usage' => rand(60..95),
              'avg_response_time' => rand(150..400),
              'last_check' => Time.current.iso8601
            },
            {
              'name' => 'Yahoo Finance',
              'status' => 'operational',
              'api_usage' => rand(40..80),
              'avg_response_time' => rand(200..500),
              'last_check' => Time.current.iso8601
            },
            {
              'name' => 'Polygon.io',
              'status' => 'operational',
              'api_usage' => rand(70..98),
              'avg_response_time' => rand(100..300),
              'last_check' => Time.current.iso8601
            }
          ]
        end
        
        # Process successful response
        if response.is_a?(Array)
          Rails.logger.info "Provider status: Array with #{response.length} providers"
          return response
        elsif response.is_a?(Hash)
          if response[:data].is_a?(Array)
            Rails.logger.info "Provider status: Hash with data array containing #{response[:data].length} providers"
            return response[:data]
          elsif response["data"].is_a?(Array)
            Rails.logger.info "Provider status: Hash with string-keyed data array containing #{response["data"].length} providers"
            return response["data"]
          end
        end
        
        Rails.logger.warn "Unexpected response format: #{response.class}"
        return []
      rescue => e
        Rails.logger.error "API request failed: #{e.message}"
        return []
      end
    end
    
    def get_reconciliation_metrics
      response = get('api/v1/metrics/reconciliation')
      
      # Si la API no está disponible, devolver datos mock
      if response.is_a?(Hash) && (response[:error] || response["error"])
        Rails.logger.info "API unavailable, returning mock reconciliation metrics"
        return [
          {
            'symbol' => 'AAPL',
            'timeframe' => '1h',
            'total_records' => rand(1000..5000),
            'inconsistencies' => rand(0..5),
            'completed_at' => (Time.current - rand(0..3600)).iso8601
          },
          {
            'symbol' => 'GOOGL',
            'timeframe' => '4h',
            'total_records' => rand(500..2000),
            'inconsistencies' => rand(0..3),
            'completed_at' => (Time.current - rand(0..3600)).iso8601
          },
          {
            'symbol' => 'MSFT',
            'timeframe' => '1d',
            'total_records' => rand(200..1000),
            'inconsistencies' => rand(0..2),
            'completed_at' => (Time.current - rand(0..3600)).iso8601
          }
        ]
      end
      
      response
    end
    
    def get_asset_data(symbol, timeframe: '1h')
      # Deprecado: usar analyze_asset en su lugar
      analyze_asset(symbol, timeframe: timeframe)
    end
    
    def get_technical_indicators(symbol, timeframe: '1h')
      # Deprecado: usar get_indicators en su lugar
      get_indicators(symbol, timeframe: timeframe)
    end
    
    def analyze_asset(symbol, timeframe: '1h')
      Rails.logger.info "Making analysis request for #{symbol} with timeframe #{timeframe}"
      
      begin
        # Validar timeframe usando TimeframeService
        unless TimeframeService.valid_timeframe?(timeframe)
          Rails.logger.warn "Invalid timeframe '#{timeframe}', using default"
          timeframe = TimeframeService.normalize_timeframe(timeframe)
        end
        
        # Mapear timeframes usando TimeframeService
        api_timeframe = TimeframeService.api_format(timeframe)
        
        body = {
          symbol: symbol,
          timeframe: api_timeframe,
          include_fundamental: true
        }
        
        response = post("api/v1/analyze", body: body)
        
        # Log the response for debugging
        Rails.logger.info "Analysis response: #{response.inspect}"
        
        # Handle error responses
        if response.is_a?(Hash) && (response[:error] || response["error"])
          Rails.logger.error "Analysis API error: #{response[:error] || response["error"]}"
          return { error: true, message: response[:error] || response["error"] }
        end
        
        return response
      rescue => e
        Rails.logger.error "Analysis API request failed: #{e.message}"
        return { error: true, message: e.message }
      end
    end
    
    def get_historical_data(symbol, timeframe: '1h', limit: 100)
      Rails.logger.info "Getting historical data for #{symbol} with timeframe #{timeframe}"
      
      begin
        # Validar timeframe usando TimeframeService
        unless TimeframeService.valid_timeframe?(timeframe)
          Rails.logger.warn "Invalid timeframe '#{timeframe}', using default"
          timeframe = TimeframeService.normalize_timeframe(timeframe)
        end
        
        api_timeframe = TimeframeService.api_format(timeframe)
        
        body = {
          symbol: symbol,
          timeframe: api_timeframe,
          limit: limit
        }
        
        response = post("api/v1/historical", body: body)
        
        if response.is_a?(Hash) && (response[:error] || response["error"])
          Rails.logger.error "Historical API error: #{response[:error] || response["error"]}"
          return { error: true, message: response[:error] || response["error"] }
        end
        
        return response
      rescue => e
        Rails.logger.error "Historical API request failed: #{e.message}"
        return { error: true, message: e.message }
      end
    end
    
    def get_indicators(symbol, timeframe: '1h', indicators: nil)
      Rails.logger.info "Getting indicators for #{symbol} with timeframe #{timeframe}"
      
      begin
        # Validar timeframe usando TimeframeService
        unless TimeframeService.valid_timeframe?(timeframe)
          Rails.logger.warn "Invalid timeframe '#{timeframe}', using default"
          timeframe = TimeframeService.normalize_timeframe(timeframe)
        end
        
        api_timeframe = TimeframeService.api_format(timeframe)
        
        body = {
          symbol: symbol,
          timeframe: api_timeframe,
          include_fundamental: true
        }
        
        # Si se especifican indicadores específicos, agregarlos
        if indicators && indicators.any?
          body[:indicators] = indicators
        end
        
        response = post("api/v1/indicators", body: body)
        
        if response.is_a?(Hash) && (response[:error] || response["error"])
          Rails.logger.error "Indicators API error: #{response[:error] || response["error"]}"
          return { error: true, message: response[:error] || response["error"] }
        end
        
        return response
      rescue => e
        Rails.logger.error "Indicators API request failed: #{e.message}"
        return { error: true, message: e.message }
      end
    end
    
    def compare_assets(symbols, timeframe: '1h')
      Rails.logger.info "Comparing assets: #{symbols.join(', ')} with timeframe #{timeframe}"
      
      begin
        # Validar timeframe usando TimeframeService
        unless TimeframeService.valid_timeframe?(timeframe)
          Rails.logger.warn "Invalid timeframe '#{timeframe}', using default"
          timeframe = TimeframeService.normalize_timeframe(timeframe)
        end
        
        api_timeframe = TimeframeService.api_format(timeframe)
        
        body = {
          symbols: symbols,
          timeframe: api_timeframe,
          include_fundamental: true
        }
        
        response = post("api/v1/compare", body: body)
        
        if response.is_a?(Hash) && (response[:error] || response["error"])
          Rails.logger.error "Compare API error: #{response[:error] || response["error"]}"
          return { error: true, message: response[:error] || response["error"] }
        end
        
        return response
      rescue => e
        Rails.logger.error "Compare API request failed: #{e.message}"
        return { error: true, message: e.message }
      end
    end
    
    def post(endpoint, body: {})
      url = "#{@base_url}/#{endpoint}"
      uri = URI.parse(url)
      
      Rails.logger.info "POST request to: #{url}"
      
      begin
        http = Net::HTTP.new(uri.host, uri.port)
        http.use_ssl = uri.scheme == 'https'
        http.verify_mode = OpenSSL::SSL::VERIFY_NONE if Rails.env.development?
        
        # Timeouts agresivos
        http.open_timeout = @open_timeout
        http.read_timeout = @read_timeout
        
        request = Net::HTTP::Post.new(uri)
        request['Authorization'] = "Bearer #{@api_key}" if @api_key
        request['Content-Type'] = 'application/json'
        request['Accept'] = 'application/json'
        request.body = body.to_json
        
        response = http.request(request)
        Rails.logger.info "POST response: #{response.code} in #{Time.current}"
        
        if response.is_a?(Net::HTTPSuccess)
          begin
            parsed_response = JSON.parse(response.body)
            return parsed_response
          rescue JSON::ParserError => e
            Rails.logger.error("Failed to parse JSON: #{e.message}")
            return { error: true, message: "Invalid JSON response" }
          end
        else
          Rails.logger.error("POST API error: #{response.code} - #{response.message}")
          return { error: true, code: response.code, message: response.message }
        end
      rescue Net::ReadTimeout, Net::OpenTimeout => e
        Rails.logger.error("POST timeout error: #{e.message}")
        return { error: true, message: "Request timeout - API too slow" }
      rescue Timeout::Error => e
        Rails.logger.error("POST timeout error: #{e.message}")
        return { error: true, message: "Request timeout - API too slow" }
      rescue => e
        Rails.logger.error("POST request failed: #{e.message}")
        return { error: true, message: e.message }
      end
    end
    
    private
    
    def get(endpoint, params: {})
      # Construir URL con parámetros de query
      url = "#{@base_url}/#{endpoint}"
      if params.any?
        query_string = params.map { |k, v| "#{k}=#{CGI.escape(v.to_s)}" }.join('&')
        url += "?#{query_string}"
      end
      
      Rails.logger.info "GET request to: #{url}"
      
      uri = URI.parse(url)
      
      begin
        http = Net::HTTP.new(uri.host, uri.port)
        http.use_ssl = uri.scheme == 'https'
        http.verify_mode = OpenSSL::SSL::VERIFY_NONE if Rails.env.development?
        
        # Timeouts agresivos
        http.open_timeout = @open_timeout
        http.read_timeout = @read_timeout
        
        request = Net::HTTP::Get.new(uri)
        request['Authorization'] = "Bearer #{@api_key}" if @api_key
        request['Accept'] = 'application/json'
        
        response = http.request(request)
        Rails.logger.info "GET response: #{response.code} in #{Time.current}"
        
        if response.is_a?(Net::HTTPSuccess)
          begin
            parsed_response = JSON.parse(response.body)
            
            # If this is the provider status endpoint, ensure we return in the right format
            if endpoint == 'api/v1/providers/status'
              if parsed_response.is_a?(Array)
                Rails.logger.info "API returned raw array of #{parsed_response.length} providers"
                return parsed_response
              elsif parsed_response.is_a?(Hash) && parsed_response["data"].is_a?(Array)
                Rails.logger.info "API returned hash with string keys and data array"
                return parsed_response["data"]
              end
            end
            
            return parsed_response
          rescue JSON::ParserError => e
            Rails.logger.error("Failed to parse JSON: #{e.message}")
            return { error: true, message: "Invalid JSON response" }
          end
        else
          Rails.logger.error("GET API error: #{response.code} - #{response.message}")
          return { error: true, code: response.code, message: response.message }
        end
      rescue Net::ReadTimeout, Net::OpenTimeout => e
        Rails.logger.error("GET timeout error: #{e.message}")
        return { error: true, message: "Request timeout - API too slow" }
      rescue Timeout::Error => e
        Rails.logger.error("GET timeout error: #{e.message}")
        return { error: true, message: "Request timeout - API too slow" }
      rescue => e
        Rails.logger.error("GET request failed: #{e.message}")
        return { error: true, message: e.message }
      end
    end
  end