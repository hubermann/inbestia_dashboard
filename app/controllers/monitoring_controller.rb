class MonitoringController < ApplicationController
  def index
    @api_service = InbestiaApiService.instance
    
    # Pre-load monitoring data for faster page load
    @initial_data = {
      system_metrics: @api_service.get_system_metrics,
      providers_status: @api_service.get_providers_status,
      reconciliation_metrics: @api_service.get_reconciliation_metrics,
      timestamp: Time.current
    }
    
  rescue => e
    Rails.logger.error "Error fetching monitoring data: #{e.message}"
    @initial_data = {
      error: true,
      message: "Unable to fetch monitoring data"
    }
  end
  
  # API endpoints for real-time data updates
  def realtime
    @api_service = InbestiaApiService.instance
    
    render json: {
      success: true,
      data: {
        system_metrics: @api_service.get_system_metrics,
        providers_status: @api_service.get_providers_status,
        reconciliation_metrics: @api_service.get_reconciliation_metrics,
        timestamp: Time.current
      }
    }
  rescue => e
    render json: {
      success: false,
      error: e.message
    }
  end
  
  def alerts
    # In a real implementation, this would fetch from a database or monitoring service
    alerts = [
      {
        id: 1,
        severity: 'warning',
        title: 'High API Usage',
        message: 'Alpha Vantage API usage at 85% of daily limit',
        timestamp: 5.minutes.ago
      },
      {
        id: 2,
        severity: 'error',
        title: 'Provider Timeout',
        message: 'Yahoo Finance API experiencing timeouts',
        timestamp: 2.minutes.ago
      },
      {
        id: 3,
        severity: 'info',
        title: 'Reconciliation Complete',
        message: 'Daily reconciliation completed successfully',
        timestamp: 1.hour.ago
      }
    ]
    
    render json: {
      success: true,
      alerts: alerts,
      timestamp: Time.current
    }
  end
  
  def performance
    # Performance metrics over time
    performance_data = {
      response_times: generate_time_series_data(24, 100, 500),
      error_rates: generate_time_series_data(24, 0, 5),
      api_usage: generate_time_series_data(24, 1000, 10000),
      timestamp: Time.current
    }
    
    render json: {
      success: true,
      data: performance_data
    }
  end
  
  private
  
  def generate_time_series_data(hours, min_value, max_value)
    (0...hours).map do |i|
      {
        time: i.hours.ago.strftime('%H:%M'),
        value: rand(min_value..max_value)
      }
    end.reverse
  end
end