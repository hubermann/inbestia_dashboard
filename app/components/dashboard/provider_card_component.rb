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
      apiUsage: provider_metrics[:api_usage] || 0,
      apiLimit: provider_metrics[:api_limit] || 1000,
      avgLatency: provider_metrics[:avg_latency] || 0,
      successRate: provider_metrics[:success_rate] || 0
    }
  end

  def provider_logo_path
    "/assets/providers/#{provider.name.downcase.gsub(' ', '_')}_logo.png"
  end

  def provider_status
    return 'offline' unless provider_metrics[:status]
    
    case provider_metrics[:status].to_s.downcase
    when 'active', 'online'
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