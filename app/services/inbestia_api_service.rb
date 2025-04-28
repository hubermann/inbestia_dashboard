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
      get('providers/status')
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
      
      http = Net::HTTP.new(uri.host, uri.port)
      http.use_ssl = (uri.scheme == 'https')
      http.open_timeout = @timeout
      http.read_timeout = @timeout
      
      request = Net::HTTP::Get.new(uri)
      request['Authorization'] = "Bearer #{@api_key}" if @api_key.present?
      request['Content-Type'] = 'application/json'
      
      response = http.request(request)
      
      if response.is_a?(Net::HTTPSuccess)
        JSON.parse(response.body)
      else
        Rails.logger.error("API error: #{response.code} - #{response.body}")
        { error: true, code: response.code, message: response.message }
      end
    rescue => e
      Rails.logger.error("API request failed: #{e.message}")
      { error: true, message: e.message }
    end
  end