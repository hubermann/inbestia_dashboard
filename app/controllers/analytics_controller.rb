class AnalyticsController < ApplicationController
  def show
    @api_client = ApiClient.new
    
    # Obtener datos de análisis para un símbolo por defecto
    @symbol = params[:symbol] || 'AAPL'
    @timeframe = params[:timeframe] || 'daily'
    
    # Obtener análisis del activo
    analyze_response = @api_client.get_analyze(symbol: @symbol, timeframe: @timeframe)
    @analysis = analyze_response[:success] ? analyze_response[:data] : nil
    
    # Obtener indicadores técnicos
    indicators_response = @api_client.get_indicators(symbol: @symbol, timeframe: @timeframe)
    @indicators = indicators_response[:success] ? indicators_response[:data] : nil
    if Rails.env.development?
      Rails.logger.info("Indicators Response Raw: #{indicators_response.inspect}")
      
      Rails.logger.info("Indicators Data Type: #{@indicators.class}")
      Rails.logger.info("EMA Data Type: #{@indicators['ema'].class if @indicators && @indicators['ema']}")
      Rails.logger.info("EMA Data: #{@indicators['ema'].inspect if @indicators && @indicators['ema']}")
    end
  end
  
  def provider_reliability
    @api_client = ApiClient.new
    
    # Obtener datos de confiabilidad de proveedores
    provider_response = @api_client.get_provider_status
    @providers = provider_response[:success] ? provider_response[:data] : []
  end
  
  def historical_performance
    @api_client = ApiClient.new
    
    # Parámetros para datos históricos
    @symbol = params[:symbol] || 'AAPL'
    @timeframe = params[:timeframe] || 'daily'
    @start_date = params[:start_date] || (Date.today - 30.days).strftime('%Y-%m-%d')
    @end_date = params[:end_date] || Date.today.strftime('%Y-%m-%d')
    
    # Obtener datos históricos
    historical_response = @api_client.get_historical(
      symbol: @symbol,
      start_date: @start_date,
      end_date: @end_date,
      timeframe: @timeframe
    )
    @historical_data = historical_response[:success] ? historical_response[:data] : nil
  end
  
  def compare
    @api_client = ApiClient.new
    
    # Parámetros para comparación
    @symbols = params[:symbols].present? ? params[:symbols].split(',') : ['AAPL', 'MSFT', 'GOOG']
    @timeframe = params[:timeframe] || 'daily'
    @start_date = params[:start_date] || (Date.today - 30.days).strftime('%Y-%m-%d')
    @end_date = params[:end_date] || Date.today.strftime('%Y-%m-%d')
    
    # Obtener comparación de activos
    compare_response = @api_client.get_compare(
      symbols: @symbols,
      start_date: @start_date,
      end_date: @end_date,
      timeframe: @timeframe
    )
    @comparison_data = compare_response[:success] ? compare_response[:data] : nil
  end
end
