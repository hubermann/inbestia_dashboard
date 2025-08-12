class AssetAnalysisController < ApplicationController
  protect_from_forgery except: [:analyze]
  
  def index
    Rails.logger.info "=== ASSET ANALYSIS INDEX REQUEST ==="
    Rails.logger.info "Request path: #{request.path}"
    Rails.logger.info "Request method: #{request.method}"
    Rails.logger.info "User agent: #{request.user_agent}"
    
    begin
      @api_service = InbestiaApiService.instance
      Rails.logger.info "InbestiaApiService instance created successfully"
      
      # Get initial list of assets and basic metrics
      @initial_data = {
        featured_assets: get_featured_assets,
        recent_analysis: get_recent_analysis,
        timestamp: Time.current,
        debug_info: {
          controller: 'AssetAnalysisController',
          action: 'index',
          rails_env: Rails.env,
          api_url: Rails.application.config.inbestia_api_url
        }
      }
      
      Rails.logger.info "Initial data prepared: #{@initial_data.keys}"
      Rails.logger.info "About to render view..."
      
    rescue => e
      Rails.logger.error "ERROR in AssetAnalysisController#index: #{e.message}"
      Rails.logger.error "Backtrace: #{e.backtrace.first(5).join('\n')}"
      
      @initial_data = {
        error: true,
        message: "Unable to fetch asset analysis data",
        error_details: e.message,
        timestamp: Time.current
      }
    end
    
    Rails.logger.info "=== ASSET ANALYSIS INDEX COMPLETE ==="
  end
  
  # Endpoint específico para debug
  def debug_info
    Rails.logger.info "=== DEBUG INFO REQUEST ==="
    
    debug_data = {
      timestamp: Time.current,
      controller_status: "AssetAnalysisController working",
      request_info: {
        path: request.path,
        method: request.method,
        format: request.format.to_s,
        user_agent: request.user_agent&.slice(0, 100)
      },
      environment: {
        rails_env: Rails.env,
        ruby_version: RUBY_VERSION,
        rails_version: Rails.version
      },
      api_config: {
        inbestia_url: Rails.application.config.inbestia_api_url,
        use_mock: Rails.application.config.use_mock_api,
        timeout: Rails.application.config.inbestia_api_timeout
      },
      files_status: {
        view_exists: File.exist?(Rails.root.join('app/views/asset_analysis/index.html.erb')),
        js_exists: File.exist?(Rails.root.join('app/javascript/pages/asset_analysis.js')),
        compiled_js_exists: File.exist?(Rails.root.join('public/assets/asset_analysis.js'))
      }
    }
    
    Rails.logger.info "Debug data prepared: #{debug_data}"
    
    respond_to do |format|
      format.json { render json: debug_data }
      format.html { render json: debug_data }
    end
  end
  
  # API endpoint to be called from React
  def analyze
    Rails.logger.info "=== ASSET ANALYSIS ANALYZE REQUEST ==="
    
    @api_service = InbestiaApiService.instance
    
    # Get parameters
    symbol = params[:symbol]&.upcase
    timeframe = params[:timeframe] || '1h'
    
    Rails.logger.info "Analyzing: symbol=#{symbol}, timeframe=#{timeframe}"
    
    return render json: { success: false, error: "Symbol is required" } if symbol.blank?
    
    # Perform analysis using the new analyze endpoint
    analysis_data = @api_service.analyze_asset(symbol, timeframe: timeframe)
    
    if analysis_data && !analysis_data[:error]
      Rails.logger.info "Analysis successful for #{symbol}"
      # Return JSON with analysis data
      render json: {
        success: true,
        data: analysis_data,
        timestamp: Time.current
      }
    else
      Rails.logger.warn "Analysis failed for #{symbol}: #{analysis_data[:message] if analysis_data}"
      render json: { 
        success: false, 
        error: analysis_data[:message] || "Failed to analyze asset" 
      }
    end
  end
  
  private
  
  def get_featured_assets
    # Returns hardcoded featured assets for now
    [
      { symbol: 'AAPL', name: 'Apple Inc.', score: 92 },
      { symbol: 'MSFT', name: 'Microsoft Corp', score: 87 },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', score: 78 },
      { symbol: 'AMZN', name: 'Amazon.com Inc.', score: 76 }
    ]
  end
  
  def get_recent_analysis
    # Returns recent analysis history
    []
  end
end
