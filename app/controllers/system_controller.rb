class SystemController < ApplicationController
  def index
    @api_client = ApiClient.new
    
    # Obtener estado de los proveedores
    provider_response = @api_client.get_provider_status
    @providers = provider_response[:success] ? provider_response[:data] : []
    
    # Obtener métricas del sistema
    system_response = @api_client.get_system_metrics
    @system_metrics = system_response[:success] ? system_response[:data] : {}
  end
  
  def show
    @api_client = ApiClient.new
    
    # Obtener estado de los proveedores
    provider_response = @api_client.get_provider_status
    @providers = provider_response[:success] ? provider_response[:data] : []
    
    # Obtener métricas del sistema
    system_response = @api_client.get_system_metrics
    @system_metrics = system_response[:success] ? system_response[:data] : {}
  end
  
  def health
    @api_client = ApiClient.new
    
    # Obtener estado de los proveedores
    provider_response = @api_client.get_provider_status
    @providers = provider_response[:success] ? provider_response[:data] : []
  end
  
  def api_limits
    @api_client = ApiClient.new
    
    # Obtener estado de los proveedores
    provider_response = @api_client.get_provider_status
    @providers = provider_response[:success] ? provider_response[:data] : []
  end
  
  def latency
    @api_client = ApiClient.new
    
    # Obtener estado de los proveedores
    provider_response = @api_client.get_provider_status
    @providers = provider_response[:success] ? provider_response[:data] : []
  end
  
  # Proxy endpoints for API status check
  def api_health
    # Try to call the inBestia API /health endpoint
    begin
      response = Net::HTTP.get_response(URI.parse("#{Rails.application.config.inbestia_api_url.gsub('/api/v1', '')}/health"))
      render plain: response.body, status: response.code
    rescue => e
      render plain: "API not available: #{e.message}", status: 503
    end
  end
  
  def api_info
    # Try to call the inBestia API /api/v1/info endpoint
    begin
      response = Net::HTTP.get_response(URI.parse("#{Rails.application.config.inbestia_api_url}/info"))
      
      if response.code.to_i == 200
        # Parse the response
        data = JSON.parse(response.body)
        render json: data, status: 200
      else
        # Try to provide a mock response based on configuration
        mock_response = {
          name: "inBestia API",
          version: "0.1.0",
          data_mode: Rails.application.config.use_mock_api ? "mock" : "real",
          description: "API para el análisis y puntuación de activos financieros"
        }
        render json: mock_response, status: 200
      end
    rescue => e
      # In case of errors, provide a mock response indicating the API is down
      mock_response = {
        name: "inBestia API",
        version: "0.1.0",
        data_mode: Rails.application.config.use_mock_api ? "mock" : "real",
        description: "API para el análisis y puntuación de activos financieros",
        status: "offline",
        error: e.message
      }
      render json: mock_response, status: 503
    end
  end
end
