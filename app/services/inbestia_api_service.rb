class InbestiaApiService
    include Singleton
    
    def initialize
      @base_url = Rails.application.config.inbestia_api_url
      @api_key = Rails.application.config.inbestia_api_key
      @timeout = Rails.application.config.inbestia_api_timeout || 30
      Rails.logger.info "API Service initialized with URL: #{@base_url}"
    end
    
    def get_system_metrics
      get('metrics/system')
    end
    
    def get_providers_status
      # Log mode for debugging
      Rails.logger.debug "API mode: #{Rails.application.config.use_mock_api ? 'mock' : 'real'}"
      
      # Only use real data, no mocks
      begin
        response = get('providers/status')
        
        # Log detailed response for debugging
        Rails.logger.info "Provider status API response: #{response.inspect}"
        
        # If API returned an error, return empty array
        if response.is_a?(Hash) && (response[:error] || response["error"])
          Rails.logger.debug "API returned error, returning empty array"
          return []
        end
        
        # Log successful API response
        Rails.logger.debug "Got provider data from API: #{response.is_a?(Array) ? response.length : 'Not an array'} providers"
        
        # Return the array directly if response is an array
        if response.is_a?(Array)
          return response
        end
        
        # If we have data in a hash, extract it
        if response.is_a?(Hash) && response[:data].is_a?(Array)
          return response[:data]
        end
        
        if response.is_a?(Hash) && response["data"].is_a?(Array)
          return response["data"]
        end
        
        # Default fallback - just return the response
        return response
      rescue => e
        # If API call failed, return empty array
        Rails.logger.error "API request failed: #{e.message}"
        Rails.logger.debug "Returning empty array"
        return []
      end
    end
    
    def get_reconciliation_metrics
      get('metrics/reconciliation')
    end
    
    def get_asset_data(symbol, timeframe: 'daily')
      get("assets/#{symbol}", params: { timeframe: timeframe })
    end
    
    def get_technical_indicators(symbol, timeframe: 'daily')
      get("indicators/#{symbol}", params: { timeframe: timeframe })
    end
    
    private
    
    def get(endpoint, params: {})
      # Asegurar que la URL tiene formato correcto
      url = @base_url.end_with?('/') ? @base_url : @base_url + '/'
      
      # Construir la URI correctamente
      begin
        uri = URI.join(url, endpoint)
        uri.query = URI.encode_www_form(params) if params.present?
      rescue URI::InvalidURIError => e
        Rails.logger.error "Invalid URI construction: #{e.message}, attempting manual construction"
        
        # Intento manual de construir la URI
        url = url.gsub(/\/+$/, '')  # Quitar slash final si existe
        endpoint = endpoint.gsub(/^\/+/, '')  # Quitar slash inicial si existe
        full_url = "#{url}/#{endpoint}"
        uri = URI.parse(full_url)
        uri.query = URI.encode_www_form(params) if params.present?
      end
      
      Rails.logger.info "Making API request to: #{uri}"
      
      http = Net::HTTP.new(uri.host, uri.port)
      http.use_ssl = (uri.scheme == 'https')
      http.open_timeout = @timeout
      http.read_timeout = @timeout
      
      request = Net::HTTP::Get.new(uri)
      request['Authorization'] = "Bearer #{@api_key}" if @api_key.present?
      request['Content-Type'] = 'application/json'
      
      response = http.request(request)
      
      Rails.logger.info "API raw response: #{response.code} - #{response.body.to_s[0..200]}"
      
      if response.is_a?(Net::HTTPSuccess)
        begin
          parsed_response = JSON.parse(response.body)
          
          # If this is the provider status endpoint, ensure we return in the right format
          if endpoint == 'providers/status'
            
            if parsed_response.is_a?(Array)
              # If the API returns a raw array, return it directly
              Rails.logger.debug "API returned raw array of #{parsed_response.length} providers"
              return parsed_response
            elsif parsed_response.is_a?(Hash) && parsed_response["data"].is_a?(Array)
              # If it's already in the right format with string keys
              Rails.logger.debug "API returned hash with string keys and data array"
              return parsed_response["data"]
            end
          end
          
          return parsed_response
        rescue JSON::ParserError => e
          Rails.logger.error("Failed to parse JSON: #{e.message}")
          return { error: true, message: "Invalid JSON response" }
        end
      else
        Rails.logger.error("API error: #{response.code} - #{response.body}")
        return { error: true, code: response.code, message: response.message }
      end
    rescue => e
      Rails.logger.error("API request failed: #{e.message}")
      return { error: true, message: e.message }
    end
  end