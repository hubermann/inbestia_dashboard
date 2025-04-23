class MonitoringController < ApplicationController
  def show
    @api_client = ApiClient.new
    
    # Obtener métricas del sistema
    system_response = @api_client.get_system_metrics
    @system_metrics = system_response[:success] ? system_response[:data] : {}
  end
  
  def realtime
    @api_client = ApiClient.new
    
    # Placeholder para futuro monitoreo en tiempo real
    # Implementación futura: usar Action Cable para actualizaciones en tiempo real
  end
end
