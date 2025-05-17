class AssetAnalysisController < ApplicationController
  def index
    @api_service = InbestiaApiService.instance
    
    # Get initial list of assets and basic metrics
    @initial_data = {
      featured_assets: get_featured_assets,
      recent_analysis: get_recent_analysis,
      timestamp: Time.current
    }
    
  rescue => e
    Rails.logger.error "Error fetching asset analysis data: #{e.message}"
    @initial_data = {
      error: true,
      message: "Unable to fetch asset analysis data"
    }
  end
  
  # API endpoint to be called from React
  def analyze
    @api_service = InbestiaApiService.instance
    
    # Get parameters
    symbol = params[:symbol]&.upcase
    timeframe = params[:timeframe] || 'daily'
    include_fundamental = params[:include_fundamental] == 'true'
    
    return render json: { success: false, error: "Symbol is required" } if symbol.blank?
    
    # Perform analysis
    analysis_data = @api_service.get_asset_data(symbol, timeframe: timeframe)
    
    if analysis_data && !analysis_data[:error]
      # Get technical indicators
      indicators_data = @api_service.get_technical_indicators(symbol, timeframe: timeframe)
      
      # Return JSON with analysis and technical data
      render json: {
        success: true,
        analysis: analysis_data,
        indicators: indicators_data,
        timestamp: Time.current
      }
    else
      render json: { 
        success: false, 
        error: analysis_data[:message] || "Failed to analyze asset" 
      }
    end
  end
  
  private
  
  def get_featured_assets
    # Returns hardcoded featured assets for now
    # In production, this would query the database or API
    [
      { symbol: 'AAPL', name: 'Apple Inc.', score: 92 },
      { symbol: 'MSFT', name: 'Microsoft Corp', score: 87 },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', score: 78 },
      { symbol: 'AMZN', name: 'Amazon.com Inc.', score: 76 }
    ]
  end
  
  def get_recent_analysis
    # Returns recent analysis history
    # In production, this would query the database
    []
  end
end