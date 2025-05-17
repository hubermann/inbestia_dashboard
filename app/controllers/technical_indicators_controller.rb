class TechnicalIndicatorsController < ApplicationController
  def index
    @api_service = InbestiaApiService.instance
    
    # Get initial list of popular symbols for quick access
    @initial_data = {
      popular_symbols: get_popular_symbols,
      timeframes: get_available_timeframes,
      indicators: get_available_indicators,
      timestamp: Time.current
    }
    
  rescue => e
    Rails.logger.error "Error fetching technical indicators data: #{e.message}"
    @initial_data = {
      error: true,
      message: "Unable to fetch technical indicators data"
    }
  end
  
  # API endpoint to calculate indicators for a specific symbol
  def calculate
    @api_service = InbestiaApiService.instance
    
    symbol = params[:symbol]&.upcase
    timeframe = params[:timeframe] || 'daily'
    indicators = params[:indicators] || ['sma', 'ema', 'rsi', 'macd']
    
    return render json: { success: false, error: "Symbol is required" } if symbol.blank?
    
    # Get technical indicators
    indicators_data = @api_service.get_technical_indicators(symbol, timeframe: timeframe)
    
    if indicators_data && !indicators_data[:error]
      # Get asset data for price chart
      asset_data = @api_service.get_asset_data(symbol, timeframe: timeframe)
      
      render json: {
        success: true,
        symbol: symbol,
        timeframe: timeframe,
        indicators: indicators_data,
        price_data: asset_data,
        timestamp: Time.current
      }
    else
      render json: { 
        success: false, 
        error: indicators_data[:message] || "Failed to calculate indicators" 
      }
    end
  end
  
  private
  
  def get_popular_symbols
    [
      { symbol: 'AAPL', name: 'Apple Inc.' },
      { symbol: 'MSFT', name: 'Microsoft Corp' },
      { symbol: 'GOOGL', name: 'Alphabet Inc.' },
      { symbol: 'AMZN', name: 'Amazon.com Inc.' },
      { symbol: 'NVDA', name: 'NVIDIA Corp' },
      { symbol: 'TSLA', name: 'Tesla Inc.' },
      { symbol: 'JPM', name: 'JPMorgan Chase' },
      { symbol: 'JNJ', name: 'Johnson & Johnson' }
    ]
  end
  
  def get_available_timeframes
    [
      { value: '1min', label: '1 Minute' },
      { value: '5min', label: '5 Minutes' },
      { value: '15min', label: '15 Minutes' },
      { value: '30min', label: '30 Minutes' },
      { value: '60min', label: '1 Hour' },
      { value: 'daily', label: 'Daily' },
      { value: 'weekly', label: 'Weekly' },
      { value: 'monthly', label: 'Monthly' }
    ]
  end
  
  def get_available_indicators
    [
      { key: 'sma', name: 'Simple Moving Average', category: 'trend' },
      { key: 'ema', name: 'Exponential Moving Average', category: 'trend' },
      { key: 'rsi', name: 'Relative Strength Index', category: 'momentum' },
      { key: 'macd', name: 'MACD', category: 'momentum' },
      { key: 'bb', name: 'Bollinger Bands', category: 'volatility' },
      { key: 'stoch', name: 'Stochastic Oscillator', category: 'momentum' },
      { key: 'atr', name: 'Average True Range', category: 'volatility' },
      { key: 'adx', name: 'Average Directional Index', category: 'trend' },
      { key: 'obv', name: 'On-Balance Volume', category: 'volume' },
      { key: 'cci', name: 'Commodity Channel Index', category: 'momentum' }
    ]
  end
end