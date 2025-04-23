class MetricsCollectionJob < ApplicationJob
  queue_as :default
  
  def perform
    collect_provider_status
    collect_system_metrics
  end
  
  private
  
  def collect_provider_status
    api_client = ApiClient.new
    response = api_client.get_provider_status
    
    return unless response[:success]
    
    response[:data].each do |provider_data|
      provider = Provider.find_or_initialize_by(
        provider_type: provider_data['type']
      )
      
      # Actualizar con los datos de la API
      provider.update(
        name: provider_data['name'],
        status: determine_status(provider_data),
        active: provider_data['active'],
        last_checked_at: Time.current,
        rate_limit_remaining: provider_data['rate_limit_remaining'],
        rate_limit_reset_at: Time.zone.at(provider_data['rate_limit_reset']),
        response_time_ms: provider_data['response_time_ms']
      )
    end
  end
  
  def collect_system_metrics
    api_client = ApiClient.new
    response = api_client.get_system_metrics
    
    return unless response[:success]
    
    # Almacenar métricas del sistema
    metrics = response[:data]
    SystemMetric.create!(
      cpu_usage: metrics['cpu_usage'],
      memory_usage: metrics['memory_usage'],
      database_connections: metrics['database_connections'],
      cache_hit_ratio: metrics['cache_hit_ratio'],
      active_requests: metrics['active_requests']
    )
  end
  
  def determine_status(provider_data)
    return 'offline' unless provider_data['available']
    
    if provider_data['rate_limit_remaining'].to_i < 100
      'degraded'
    else
      'online'
    end
  end
end