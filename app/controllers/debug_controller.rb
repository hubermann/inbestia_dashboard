class DebugController < ApplicationController
  def index
    render json: {
      message: "Debug controller working",
      timestamp: Time.current,
      rails_env: Rails.env
    }
  end

  def config_debug
    render json: {
      timestamp: Time.current,
      environment_variables: {
        inbestia_api_url_env: ENV['INBESTIA_API_URL'],
        inbestia_api_timeout_env: ENV['INBESTIA_API_TIMEOUT'],
        use_mock_api_env: ENV['USE_MOCK_API']
      },
      rails_config: {
        inbestia_api_url: Rails.application.config.inbestia_api_url,
        inbestia_api_timeout: Rails.application.config.inbestia_api_timeout,
        use_mock_api: Rails.application.config.use_mock_api,
        inbestia_api_key: Rails.application.config.inbestia_api_key&.slice(0, 10) + "..."
      },
      api_service_debug: begin
        service = InbestiaApiService.instance
        {
          base_url: service.instance_variable_get(:@base_url),
          timeout: service.instance_variable_get(:@timeout),
          api_key_present: service.instance_variable_get(:@api_key).present?
        }
      rescue => e
        { error: e.message }
      end
    }
  end

  def asset_analysis_debug
    @debug_info = {
      timestamp: Time.current,
      environment: Rails.env,
      asset_analysis_controller: {
        exists: defined?(AssetAnalysisController),
        methods: AssetAnalysisController.instance_methods(false) rescue "Controller not found"
      },
      routes: {
        asset_analysis_index: Rails.application.routes.url_helpers.asset_analysis_path rescue "Route not found",
        api_indicators: "/api/v1/indicators"
      },
      javascript: {
        multitemporal_file_exists: File.exist?(Rails.root.join('app/javascript/components/analysis/MultiTemporalAnalysis.jsx')),
        asset_analysis_file_exists: File.exist?(Rails.root.join('app/javascript/pages/asset_analysis.js'))
      },
      api_config: {
        inbestia_url: Rails.application.config.inbestia_api_url,
        use_mock: Rails.application.config.use_mock_api,
        timeout: Rails.application.config.inbestia_api_timeout
      }
    }
    
    render json: @debug_info
  end

  def test_indicators_endpoint
    Rails.logger.info "=== TESTING INDICATORS ENDPOINT ==="
    
    begin
      # Simular request POST a indicators
      response = {
        test_timestamp: Time.current,
        controller_test: "Starting indicators test",
        params_received: {
          symbol: params[:symbol] || "TEST",
          timeframe: params[:timeframe] || "1h", 
          indicators: params[:indicators] || ["adx", "rsi"]
        }
      }
      
      # Test TimeframeService
      begin
        timeframes = TimeframeService.all_timeframes
        response[:timeframe_service] = {
          status: "working",
          available_timeframes: timeframes,
          config_source: TimeframeService.debug_info[:config_source]
        }
      rescue => e
        response[:timeframe_service] = {
          status: "error",
          error: e.message
        }
      end
      
      # Test InbestiaApiService
      begin
        api_service = InbestiaApiService.instance
        response[:api_service] = {
          status: "instance_created",
          class: api_service.class.name,
          base_url: api_service.instance_variable_get(:@base_url),
          timeout: api_service.instance_variable_get(:@timeout)
        }
      rescue => e
        response[:api_service] = {
          status: "error", 
          error: e.message
        }
      end
      
      render json: response
      
    rescue => e
      Rails.logger.error "Debug test failed: #{e.message}"
      render json: {
        error: true,
        message: e.message,
        backtrace: e.backtrace.first(5)
      }
    end
  end

  def test_frontend_load
    # Verificar que los archivos JavaScript existen
    js_files = {
      asset_analysis: Rails.root.join('app/javascript/pages/asset_analysis.js'),
      multitemporal: Rails.root.join('app/javascript/components/analysis/MultiTemporalAnalysis.jsx'),
      timeframes_config: Rails.root.join('app/javascript/config/timeframes.js')
    }
    
    files_status = js_files.map do |name, path|
      {
        name: name,
        exists: File.exist?(path),
        path: path.to_s,
        size: File.exist?(path) ? File.size(path) : 0
      }
    end
    
    render json: {
      javascript_files: files_status,
      public_assets: {
        compiled_js_exists: File.exist?(Rails.root.join('public/assets/asset_analysis.js')),
        manifest_exists: File.exist?(Rails.root.join('public/assets/.sprockets-manifest*.json'))
      },
      webpack_dev_server: {
        note: "Check if webpack dev server is running on port 3036",
        command: "bin/dev or npm run build"
      }
    }
  end
end
