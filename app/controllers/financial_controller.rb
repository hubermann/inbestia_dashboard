class FinancialController < ApplicationController
  def show
    @api_client = ApiClient.new
    
    # Obtener las 5 mejores puntuaciones financieras
    scores_response = @api_client.get_financial_scores(top_n: 5)
    @top_scores = scores_response[:success] ? scores_response[:data] : []
  end
  
  def scores
    @api_client = ApiClient.new
    
    # Parámetros para el número de activos a mostrar
    @limit = params[:limit].present? ? params[:limit].to_i : 10
    
    # Obtener puntuaciones financieras
    scores_response = @api_client.get_financial_scores(top_n: @limit)
    @scores = scores_response[:success] ? scores_response[:data] : []
  end
  
  def comparison
    @api_service = InbestiaApiService.instance
    
    # Pre-load initial data for faster page load
    @initial_data = {
      available_symbols: get_popular_symbols,
      comparison_metrics: get_comparison_metrics,
      timestamp: Time.current
    }
    
  rescue => e
    Rails.logger.error "Error fetching comparison data: #{e.message}"
    @initial_data = {
      error: true,
      message: "Unable to fetch comparison data"
    }
  end
  
  # API endpoint to compare multiple assets
  def compare_assets
    symbols = params[:symbols]
    
    return render json: { success: false, error: "Symbols are required" } if symbols.blank?
    
    symbols_array = symbols.is_a?(String) ? symbols.split(',') : symbols
    comparison_data = {}
    
    symbols_array.each do |symbol|
      symbol = symbol.strip.upcase
      
      # Simulate fetching data for each symbol
      asset_data = generate_asset_comparison_data(symbol)
      comparison_data[symbol] = asset_data
    end
    
    render json: {
      success: true,
      symbols: symbols_array,
      data: comparison_data,
      summary: calculate_comparison_summary(comparison_data),
      timestamp: Time.current
    }
  rescue => e
    render json: {
      success: false,
      error: e.message
    }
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
      { symbol: 'META', name: 'Meta Platforms' },
      { symbol: 'NFLX', name: 'Netflix Inc.' }
    ]
  end
  
  def get_comparison_metrics
    [
      { key: 'price', name: 'Current Price', format: 'currency' },
      { key: 'market_cap', name: 'Market Cap', format: 'currency' },
      { key: 'pe_ratio', name: 'P/E Ratio', format: 'number' },
      { key: 'eps', name: 'EPS', format: 'currency' },
      { key: 'dividend_yield', name: 'Dividend Yield', format: 'percentage' },
      { key: 'beta', name: 'Beta', format: 'number' },
      { key: 'volume', name: 'Volume', format: 'number' },
      { key: 'rsi', name: 'RSI', format: 'number' },
      { key: 'sma_50', name: '50 Day SMA', format: 'currency' },
      { key: 'sma_200', name: '200 Day SMA', format: 'currency' }
    ]
  end
  
  def generate_asset_comparison_data(symbol)
    # Simulate data generation - in production, this would come from the API
    base_price = 100 + rand(400)
    
    {
      symbol: symbol,
      price: base_price + rand(-20..20),
      market_cap: (base_price * rand(1_000_000..10_000_000)),
      pe_ratio: 15 + rand(20).to_f,
      eps: 5 + rand(10).to_f,
      dividend_yield: rand(0..4).to_f,
      beta: 0.8 + rand(0.8),
      volume: rand(1_000_000..50_000_000),
      rsi: 30 + rand(40),
      sma_50: base_price * (0.95 + rand(0.1)),
      sma_200: base_price * (0.90 + rand(0.2)),
      day_change: rand(-5.0..5.0),
      year_change: rand(-30.0..50.0),
      score: 60 + rand(35)
    }
  end
  
  def calculate_comparison_summary(data)
    return {} if data.empty?
    
    symbols = data.keys
    
    {
      best_performer: symbols.max_by { |s| data[s][:year_change] },
      highest_market_cap: symbols.max_by { |s| data[s][:market_cap] },
      best_value: symbols.min_by { |s| data[s][:pe_ratio] },
      highest_dividend: symbols.max_by { |s| data[s][:dividend_yield] },
      most_volatile: symbols.max_by { |s| data[s][:beta] },
      highest_score: symbols.max_by { |s| data[s][:score] }
    }
  end
end
