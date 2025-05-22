class DashboardController < ApplicationController
  def index
    # Pre-load initial data for faster page load
    @api_service = InbestiaApiService.instance
    
    # Fetch system metrics
    system_metrics = @api_service.get_system_metrics
    
    # Fetch provider status
    providers_status = @api_service.get_providers_status
    
    # Log provider status for debugging if needed
    if providers_status.is_a?(Hash) && providers_status[:data].is_a?(Array)
      Rails.logger.debug "Provider status: Hash with data array containing #{providers_status[:data].length} providers"
    elsif providers_status.is_a?(Hash) && providers_status["data"].is_a?(Array)
      Rails.logger.debug "Provider status: Hash with string-keyed data array containing #{providers_status["data"].length} providers"
    elsif providers_status.is_a?(Array)
      Rails.logger.debug "Provider status: Array with #{providers_status.length} providers"
    else
      Rails.logger.debug "Provider status format unexpected: #{providers_status.inspect}"
    end
    
    # Fetch reconciliation metrics  
    reconciliation_metrics = @api_service.get_reconciliation_metrics
    
    # Combine all data
    @initial_data = {
      system_metrics: system_metrics,
      providers_status: providers_status,
      reconciliation_metrics: reconciliation_metrics,
      timestamp: Time.current
    }
    
  rescue => e
    Rails.logger.error "Error fetching dashboard data: #{e.message}"
    @initial_data = {
      error: true,
      message: "Unable to fetch dashboard data"
    }
  end
end