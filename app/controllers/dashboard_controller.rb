class DashboardController < ApplicationController
  def index
    @api_client = ApiClient.new
    
    # Obtener estado de los proveedores
    provider_response = @api_client.get_provider_status
    @providers = provider_response[:success] ? provider_response[:data] : []
    
    # Si no hay proveedores disponibles desde la API, usar datos de ejemplo para desarrollo
    if @providers.blank?
      @providers = create_sample_providers
      @provider_metrics = create_sample_provider_metrics
    else
      # Convertir los proveedores a objetos Provider si son hashes
      @providers = @providers.map.with_index do |provider, index|
        if provider.is_a?(Hash)
          # Convertir hash a objeto con id único basado en la posición del array
          Provider.new(
            id: index + 1,
            name: provider['name'],
            api_key: provider['api_key'] || 'api_key'
          )
        else
          provider
        end
      end
      
      # Obtener métricas de los proveedores
      @provider_metrics = {}
      @providers.each do |provider|
        # Buscar métricas por nombre en lugar de id
        metrics_response = @api_client.get_provider_metrics(provider.name)
        @provider_metrics[provider.id] = metrics_response[:success] ? metrics_response[:data] : {}
      end
    end
    
    # Obtener métricas del sistema
    system_response = @api_client.get_system_metrics
    @system_metrics = system_response[:success] ? system_response[:data] : {}
    
    # Obtener métricas de reconciliación
    reconciliation_response = @api_client.get_reconciliation_metrics
    @reconciliation_metrics = reconciliation_response[:success] ? reconciliation_response[:data] : []
  end
  
  private
  
  # Crear proveedores de ejemplo para desarrollo
  def create_sample_providers
    [
      Provider.new(id: 1, name: 'Alpha Vantage', api_key: 'sample_key'),
      Provider.new(id: 2, name: 'Yahoo Finance', api_key: 'sample_key'),
      Provider.new(id: 3, name: 'Polygon.io', api_key: 'sample_key')
    ]
  end
  
  # Crear métricas de ejemplo para desarrollo
  def create_sample_provider_metrics
    {
      1 => { status: 'online', api_usage: 450, api_limit: 500, avg_latency: 328, success_rate: 98.5 },
      2 => { status: 'online', api_usage: 1200, api_limit: 2000, avg_latency: 412, success_rate: 96.2 },
      3 => { status: 'degraded', api_usage: 750, api_limit: 1000, avg_latency: 245, success_rate: 87.9 }
    }
  end
end
