class HistoricalController < ApplicationController
  def index
    @api_service = InbestiaApiService.instance
    
    # Pre-load data for faster page load
    @initial_data = {
      available_symbols: get_available_symbols,
      timeframes: get_available_timeframes,
      timestamp: Time.current
    }
    
  rescue => e
    Rails.logger.error "Error fetching historical data: #{e.message}"
    @initial_data = {
      error: true,
      message: "Unable to fetch historical data"
    }
  end
  
  # API endpoint to fetch historical data
  def fetch
    @api_service = InbestiaApiService.instance
    
    symbol = params[:symbol]&.upcase
    timeframe = params[:timeframe] || 'daily'
    period = params[:period] || '30d'
    
    return render json: { success: false, error: "Symbol is required" } if symbol.blank?
    
    # Simulated historical data - in production, this would come from the API
    historical_data = generate_historical_data(symbol, timeframe, period)
    
    render json: {
      success: true,
      symbol: symbol,
      timeframe: timeframe,
      period: period,
      data: historical_data,
      summary: calculate_summary(historical_data),
      timestamp: Time.current
    }
  rescue => e
    render json: {
      success: false,
      error: e.message
    }
  end
  
  private
  
  def get_available_symbols
    [
      { symbol: 'AAPL', name: 'Apple Inc.' },
      { symbol: 'MSFT', name: 'Microsoft Corp' },
      { symbol: 'GOOGL', name: 'Alphabet Inc.' },
      { symbol: 'AMZN', name: 'Amazon.com Inc.' },
      { symbol: 'NVDA', name: 'NVIDIA Corp' },
      { symbol: 'TSLA', name: 'Tesla Inc.' },
      { symbol: 'JPM', name: 'JPMorgan Chase' },
      { symbol: 'JNJ', name: 'Johnson & Johnson' },
      { symbol: 'FB', name: 'Meta Platforms' },
      { symbol: 'BRK.B', name: 'Berkshire Hathaway' }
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
  
  def generate_historical_data(symbol, timeframe, period)
    # Calculate number of points based on period
    points = case period
    when '1d' then 24
    when '1w' then 168
    when '30d' then 720
    when '90d' then 2160
    when '1y' then 365
    else 30
    end
    
    # Generate data points
    current_price = 150 + rand(50)
    data = []
    
    points.times do |i|
      date = case timeframe
      when /min/
        i.minutes.ago
      when 'daily'
        i.days.ago
      when 'weekly'
        i.weeks.ago
      when 'monthly'
        i.months.ago
      else
        i.hours.ago
      end
      
      # Create price variations
      open_price = current_price + rand(-10..10)
      close_price = open_price + rand(-5..5)
      high_price = [open_price, close_price].max + rand(0..3)
      low_price = [open_price, close_price].min - rand(0..3)
      volume = rand(1000000..5000000)
      
      data.unshift({
        date: date.iso8601,
        open: open_price.round(2),
        high: high_price.round(2),
        low: low_price.round(2),
        close: close_price.round(2),
        volume: volume
      })
      
      current_price = close_price
    end
    
    data
  end
  
  def calculate_summary(data)
    return {} if data.empty?
    
    prices = data.map { |d| d[:close] }
    volumes = data.map { |d| d[:volume] }
    
    {
      current_price: prices.last,
      price_change: prices.last - prices.first,
      price_change_pct: ((prices.last - prices.first) / prices.first * 100).round(2),
      high: prices.max,
      low: prices.min,
      avg_volume: (volumes.sum / volumes.size).round,
      total_volume: volumes.sum
    }
  end
end