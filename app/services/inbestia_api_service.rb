class InbestiaApiService
    include Singleton
    
    def initialize
      @base_url = Rails.application.config.inbestia_api_url
      @api_key = Rails.application.config.inbestia_api_key
      @timeout = Rails.application.config.inbestia_api_timeout || 30
      Rails.logger.info "API Service initialized with URL: #{@base_url}"
    end
    
    def get_system_metrics
      get('api/v1/metrics/system')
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
          return []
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
      get('api/v1/metrics/reconciliation')
    end
    
    def get_asset_data(symbol, timeframe: 'daily')
      get("api/v1/assets/#{symbol}", params: { timeframe: timeframe })
    end
    
    def get_technical_indicators(symbol, timeframe: 'daily')
      get("api/v1/indicators/#{symbol}", params: { timeframe: timeframe })
    end
    
    private
    
    def get(endpoint)
      uri = URI.parse("#{@base_url}/#{endpoint}")
      http = Net::HTTP.new(uri.host, uri.port)
      http.use_ssl = uri.scheme == 'https'
      http.verify_mode = OpenSSL::SSL::VERIFY_NONE if Rails.env.development?
      
      request = Net::HTTP::Get.new(uri)
      request['Authorization'] = "Bearer #{@api_key}"
      request['Accept'] = 'application/json'
      
      begin
        response = http.request(request)
        Rails.logger.info "API raw response: #{response.code} - #{response.body}"
        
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
          Rails.logger.error("API error: #{response.code} - #{response.body}")
          return { error: true, code: response.code, message: response.message }
        end
      rescue => e
        Rails.logger.error("API request failed: #{e.message}")
        return { error: true, message: e.message }
      end
    end
  end