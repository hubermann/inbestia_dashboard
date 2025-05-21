class DashboardController < ApplicationController
  def index
    # Pre-load initial data for faster page load
    @api_service = InbestiaApiService.instance
    
    # Fetch system metrics
    system_metrics = @api_service.get_system_metrics
    
    # Fetch provider status
    providers_status = @api_service.get_providers_status
    
    # Log detailed provider status for debugging
    if providers_status.is_a?(Hash) && providers_status[:data].is_a?(Array)
      Rails.logger.debug "Provider status: Hash with data array containing #{providers_status[:data].length} providers"
      providers_status[:data].each_with_index do |provider, index|
        Rails.logger.debug "  Provider #{index+1}: #{provider['name']} (#{provider['type_code']})"
      end
    elsif providers_status.is_a?(Array)
      Rails.logger.debug "Provider status: Array with #{providers_status.length} providers"
      providers_status.each_with_index do |provider, index|
        Rails.logger.debug "  Provider #{index+1}: #{provider['name']} (#{provider['type_code']})"
      end
    else
      Rails.logger.debug "Provider status: #{providers_status.inspect}"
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