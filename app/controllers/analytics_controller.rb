class AnalyticsController < ApplicationController
  def index
    fetch_analysis_data
  end
  
  def show
    fetch_analysis_data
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
    @symbols = params[:symbols]&.split(',') || ['AAPL', 'MSFT', 'GOOG']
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

  private

  def fetch_analysis_data
    @api_client = ApiClient.new
    @symbol = params[:symbol] || 'AAPL'
    @timeframe = params[:timeframe] || 'daily'
    
    begin
      Rails.logger.info("AnalyticsController: Fetching analysis for symbol: #{@symbol}")
      
      # Obtener análisis del activo
      analyze_response = @api_client.get_analyze(symbol: @symbol, timeframe: @timeframe)
      Rails.logger.info("AnalyticsController: Analyze Response: #{analyze_response.inspect}")
      
      @analysis = analyze_response[:success] ? analyze_response[:data] : nil
      Rails.logger.info("AnalyticsController: Analysis Data: #{@analysis.inspect}")
      
      # Obtener datos históricos para los últimos 5 días y tomar el último disponible
      historical_response = @api_client.get_historical(
        symbol: @symbol,
        start_date: (Date.today - 5.days).strftime('%Y-%m-%d'),
        end_date: Date.today.strftime('%Y-%m-%d'),
        timeframe: @timeframe
      )
      
      if historical_response[:success] && historical_response[:data] && historical_response[:data]['data'].present?
        last_record = historical_response[:data]['data'].last
        
        # Actualizar el análisis con los datos históricos más recientes
        @analysis ||= {}
        @analysis['price'] = last_record['close']
        @analysis['volume'] = last_record['volume']
        @analysis['high_24h'] = last_record['high']
        @analysis['low_24h'] = last_record['low']
        @analysis['open_24h'] = last_record['open']
        @analysis['close_24h'] = last_record['close']
        @analysis['market_cap'] = 'N/A' # No disponible en los datos históricos
      end
      
      # Obtener indicadores técnicos
      indicators_response = @api_client.get_indicators(
        symbol: @symbol, 
        timeframe: @timeframe,
        indicators: [
          'macd',
          'rsi',
          'bollinger',
          'adx',
          'stochastic',
          'atr',
          'obv',
          'cci',
          'acc_dist',
          'ema',
          'sma'
        ]
      )
      Rails.logger.info("AnalyticsController: Indicators Response: #{indicators_response.inspect}")
      
      @indicators = indicators_response[:success] ? indicators_response[:data] : nil
      Rails.logger.info("AnalyticsController: Indicators Data: #{@indicators.inspect}")
      
      if Rails.env.development?
        Rails.logger.info("Indicators Response Raw: #{indicators_response.inspect}")
        Rails.logger.info("Indicators Data Type: #{@indicators.class}")
        Rails.logger.info("EMA Data Type: #{@indicators['ema'].class if @indicators && @indicators['ema']}")
        Rails.logger.info("EMA Data: #{@indicators['ema'].inspect if @indicators && @indicators['ema']}")
      end
    rescue => e
      # Log completo del error
      Rails.logger.error("AnalyticsController#fetch_analysis_data ERROR: #{e.class} - #{e.message}")
      Rails.logger.error(e.backtrace.join("\n"))
  
      # Mostrar flash para el usuario (si querés mostrarlo arriba en la página)
      flash.now[:alert] = "Error fetching analytics data: #{e.class} - #{e.message}"
  
      # Setear las variables a nil para no romper la vista
      @analysis = nil
      @indicators = nil
    end
  end

end
