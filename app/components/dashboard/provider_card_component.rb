# frozen_string_literal: true

class Dashboard::ProviderCardComponent < ViewComponent::Base
  attr_reader :provider, :provider_metrics

  def initialize(provider:, provider_metrics: nil)
    @provider = provider
    @provider_metrics = provider_metrics || {}
  end

  def render?
    provider.present?
  end

  def provider_data
    {
      providerName: provider.name,
      providerLogo: provider_logo_path,
      status: provider_status,
      apiUsage: get_metric_value(:api_usage, :rate_limit_used),
      apiLimit: get_metric_value(:api_limit, :rate_limit_max, 1000),
      avgLatency: get_metric_value(:avg_latency, :response_time_ms, 0),
      successRate: get_metric_value(:success_rate, :success_rate, 0)
    }
  end

  def provider_logo_path
    "/assets/providers/#{provider.name.downcase.gsub(' ', '_')}_logo.png"
  end

  # Método para obtener un valor métrico con múltiples posibles keys
  def get_metric_value(*keys, default_value)
    keys.each do |key|
      # Revisar si existe como símbolo
      return provider_metrics[key] if provider_metrics[key].present?
      
      # Revisar si existe como string
      return provider_metrics[key.to_s] if provider_metrics[key.to_s].present?
    end
    
    # Si no encontramos ningún valor, devolver el default
    default_value
  end

  def provider_status
    # Verificamos varias posibles claves para el estado
    status_value = get_metric_value(:status, :available, nil)
    
    return 'offline' unless status_value
    
    # Si es boolean, convertirlo a texto
    if status_value == true
      return 'online'
    elsif status_value == false
      return 'offline'
    end
    
    # Si es texto, normalizarlo
    case status_value.to_s.downcase
    when 'active', 'online', 'true'
      'online'
    when 'warning', 'degraded'
      'degraded'
    else
      'offline'
    end
  end

  def to_json
    provider_data.to_json
  end
end