class DashboardController < ApplicationController
  def index
    @api_client = ApiClient.new
    
    # Obtener estado de los proveedores
    provider_response = @api_client.get_provider_status
    @providers = provider_response[:success] ? provider_response[:data] : []
    
    # Obtener métricas del sistema
    system_response = @api_client.get_system_metrics
    @system_metrics = system_response[:success] ? system_response[:data] : {}
    
    # Obtener métricas de reconciliación
    reconciliation_response = @api_client.get_reconciliation_metrics
    @reconciliation_metrics = reconciliation_response[:success] ? reconciliation_response[:data] : []
  end
end
