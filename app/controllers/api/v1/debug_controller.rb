class Api::V1::DebugController < ApplicationController
  skip_before_action :verify_authenticity_token
  
  def test_connectivity
    Rails.logger.info "=== DEBUG: Testing API connectivity ==="
    
    result = {
      timestamp: Time.current,
      config: {
        api_url: Rails.application.config.inbestia_api_url,
        timeout: Rails.application.config.inbestia_api_timeout,
        use_mock: Rails.application.config.use_mock_api
      },
      tests: {}
    }
    
    # Test 1: Basic connectivity
    begin
      require 'net/http'
      require 'timeout'
      
      uri = URI("#{Rails.application.config.inbestia_api_url}/health")
      
      Timeout.timeout(5) do
        response = Net::HTTP.get_response(uri)
        result[:tests][:basic_connectivity] = {
          status: 'success',
          code: response.code,
          time: Time.current
        }
      end
    rescue => e
      result[:tests][:basic_connectivity] = {
        status: 'failed',
        error: e.message,
        time: Time.current
      }
    end
    
    # Test 2: InbestiaApiService instance
    begin
      api_service = InbestiaApiService.instance
      result[:tests][:service_instance] = {
        status: 'success',
        class: api_service.class.name,
        time: Time.current
      }
    rescue => e
      result[:tests][:service_instance] = {
        status: 'failed',
        error: e.message,
        time: Time.current
      }
    end
    
    # Test 3: Quick indicators request with timeout
    begin
      Timeout.timeout(3) do
        api_service = InbestiaApiService.instance
        response = api_service.get_indicators('AAPL', timeframe: 'hour1', indicators: ['rsi'])
        result[:tests][:quick_indicators] = {
          status: 'success',
          has_data: response.present?,
          response_type: response.class.name,
          time: Time.current
        }
      end
    rescue => e
      result[:tests][:quick_indicators] = {
        status: 'failed',
        error: e.message,
        time: Time.current
      }
    end
    
    render json: result
  end
  
  def force_fallback
    Rails.logger.info "=== DEBUG: Testing fallback indicators ==="
    
    # Forzar uso de fallback data
    begin
      symbol = params[:symbol] || 'TEST'
      timeframe = params[:timeframe] || '1h'
      indicators = params[:indicators] || ['adx', 'rsi', 'ema']
      
      # Crear instancia del controller para usar métodos privados
      controller = Api::V1::IndicatorsController.new
      fallback_data = controller.send(:generate_fallback_indicators, symbol, timeframe, indicators)
      
      render json: {
        success: true,
        message: "Fallback data generated successfully",
        data: fallback_data,
        timestamp: Time.current
      }
      
    rescue => e
      render json: {
        success: false,
        error: e.message,
        timestamp: Time.current
      }
    end
  end
end
