class DebugController < ApplicationController
  def index
    # No hacemos nada especial, solo renderizamos la vista
  end

  def test_js
    render layout: 'application'
  end

  def test_api
    # Simular respuesta de API para pruebas
    render json: {
      success: true,
      message: "API funcionando correctamente",
      timestamp: Time.now.iso8601,
      test_data: {
        number: rand(1..100),
        boolean: [true, false].sample,
        text: "Esto es un texto de prueba"
      }
    }
  end
  
  def test_analyze
    # Probar el método de análisis con YPF
    api_service = InbestiaApiService.instance
    
    begin
      result = api_service.analyze_asset('YPF', timeframe: '1h')
      
      render json: {
        success: !result[:error],
        result: result,
        timestamp: Time.now.iso8601,
        test_info: {
          api_url: Rails.application.config.inbestia_api_url,
          api_key_present: Rails.application.config.inbestia_api_key.present?,
          use_mock: Rails.application.config.use_mock_api
        }
      }
    rescue => e
      render json: {
        success: false,
        error: e.message,
        backtrace: e.backtrace.first(10),
        timestamp: Time.now.iso8601
      }
    end
  end
  
  def test_indicators
    # Probar el endpoint de indicadores directamente
    api_service = InbestiaApiService.instance
    
    begin
      result = api_service.get_indicators('YPF', timeframe: '1h', indicators: ['rsi', 'macd'])
      
      render json: {
        success: !result[:error],
        result: result,
        timestamp: Time.now.iso8601,
        test_info: {
          api_url: Rails.application.config.inbestia_api_url,
          api_key_present: Rails.application.config.inbestia_api_key.present?,
          use_mock: Rails.application.config.use_mock_api
        }
      }
    rescue => e
      render json: {
        success: false,
        error: e.message,
        backtrace: e.backtrace.first(10),
        timestamp: Time.now.iso8601
      }
    end
  end
end