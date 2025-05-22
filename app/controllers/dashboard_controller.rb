class DashboardController < ApplicationController
  def index
    # Pre-load initial data for faster page load
    @api_service = InbestiaApiService.instance
    
    begin
      # Fetch system metrics
      system_metrics = @api_service.get_system_metrics
      Rails.logger.info "System metrics response: #{system_metrics.inspect}"
      
      # Fetch provider status
      providers_status = @api_service.get_providers_status
      Rails.logger.info "Provider status response: #{providers_status.inspect}"
      
      # Fetch reconciliation metrics  
      reconciliation_metrics = @api_service.get_reconciliation_metrics
      Rails.logger.info "Reconciliation metrics response: #{reconciliation_metrics.inspect}"
      
      # Combine all data
      @initial_data = {
        system_metrics: system_metrics,
        providers_status: providers_status,
        reconciliation_metrics: reconciliation_metrics,
        timestamp: Time.current
      }
      
    rescue => e
      Rails.logger.error "Error fetching dashboard data: #{e.message}"
      Rails.logger.error e.backtrace.join("\n")
      
      @initial_data = {
        error: true,
        message: "Unable to fetch dashboard data: #{e.message}",
        system_metrics: {},
        providers_status: [],
        reconciliation_metrics: [],
        timestamp: Time.current
      }
    end
  end
end