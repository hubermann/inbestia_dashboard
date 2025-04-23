class SystemController < ApplicationController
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
end
