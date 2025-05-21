class InbestiaApiService
    include Singleton
    
    def initialize
      @base_url = Rails.application.config.inbestia_api_url
      @api_key = Rails.application.config.inbestia_api_key
      @timeout = Rails.application.config.inbestia_api_timeout || 30
    end
    
    def get_system_metrics
      get('metrics/system')
    end
    
    def get_providers_status
      # Log mode for debugging
      Rails.logger.debug "API mode: #{Rails.application.config.use_mock_api ? 'mock' : 'real'}"
      
      # If we're using mock mode, return mock data directly
      if Rails.application.config.use_mock_api
        Rails.logger.debug "Using mock provider data (mock mode)"
        return MockDataService.provider_status
      end
      
      # Try to get data from API
      begin
        response = get('providers/status')
        
        # If API returned an error, use mock data as fallback
        if response.is_a?(Hash) && response[:error]
          Rails.logger.debug "API returned error, using mock provider data as fallback"
          return MockDataService.provider_status
        end
        
        # Log successful API response
        Rails.logger.debug "Got provider data from API: #{response.is_a?(Array) ? response.length : 'Not an array'} providers"
        return response
      rescue => e
        # If API call failed, use mock data as fallback
        Rails.logger.error "API request failed: #{e.message}"
        Rails.logger.debug "Using mock provider data as fallback after error"
        return MockDataService.provider_status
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
      uri = URI.join(@base_url, endpoint)
      uri.query = URI.encode_www_form(params) if params.present?
      
      Rails.logger.debug "Making API request to: #{uri}"
      
      http = Net::HTTP.new(uri.host, uri.port)
      http.use_ssl = (uri.scheme == 'https')
      http.open_timeout = @timeout
      http.read_timeout = @timeout
      
      request = Net::HTTP::Get.new(uri)
      request['Authorization'] = "Bearer #{@api_key}" if @api_key.present?
      request['Content-Type'] = 'application/json'
      
      response = http.request(request)
      
      if response.is_a?(Net::HTTPSuccess)
        begin
          parsed_response = JSON.parse(response.body)
          
          # If this is the provider status endpoint, ensure we return in the right format
          if endpoint == 'providers/status' && parsed_response.is_a?(Array)
            # If the API returns a raw array, we should structure it consistently
            Rails.logger.debug "API returned raw array of #{parsed_response.length} providers, wrapping in data property"
            return { success: true, data: parsed_response }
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