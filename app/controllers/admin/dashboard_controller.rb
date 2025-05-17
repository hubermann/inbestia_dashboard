class Admin::DashboardController < ApplicationController
  def index
    @api_service = InbestiaApiService.instance
    
    # Pre-load configuration data
    @initial_data = {
      user_settings: get_user_settings,
      api_providers: get_api_providers,
      system_config: get_system_config,
      notification_settings: get_notification_settings,
      timestamp: Time.current
    }
    
  rescue => e
    Rails.logger.error "Error fetching configuration data: #{e.message}"
    @initial_data = {
      error: true,
      message: "Unable to fetch configuration data"
    }
  end
  
  # API endpoint to update settings
  def update_settings
    category = params[:category]
    settings = params[:settings]
    
    return render json: { success: false, error: "Invalid parameters" } if category.blank? || settings.blank?
    
    # In a real implementation, this would save to database or configuration file
    success = case category
    when 'user'
      update_user_settings(settings)
    when 'api'
      update_api_settings(settings)
    when 'notifications'
      update_notification_settings(settings)
    when 'system'
      update_system_settings(settings)
    else
      false
    end
    
    if success
      render json: { success: true, message: "Settings updated successfully" }
    else
      render json: { success: false, error: "Failed to update settings" }
    end
  rescue => e
    render json: { success: false, error: e.message }
  end
  
  private
  
  def get_user_settings
    {
      theme: 'light',
      language: 'en',
      timezone: 'America/New_York',
      date_format: 'MM/DD/YYYY',
      number_format: 'en-US',
      currency: 'USD',
      refresh_interval: 30, # seconds
      auto_refresh: true,
      compact_view: false
    }
  end
  
  def get_api_providers
    [
      {
        id: 1,
        name: 'Alpha Vantage',
        enabled: true,
        api_key: 'AV_***********',
        rate_limit: 500,
        usage_today: 324,
        status: 'operational'
      },
      {
        id: 2,
        name: 'Yahoo Finance',
        enabled: true,
        api_key: 'YF_***********',
        rate_limit: 1000,
        usage_today: 456,
        status: 'operational'
      },
      {
        id: 3,
        name: 'Polygon.io',
        enabled: false,
        api_key: 'PG_***********',
        rate_limit: 10000,
        usage_today: 0,
        status: 'disabled'
      }
    ]
  end
  
  def get_system_config
    {
      maintenance_mode: false,
      debug_mode: false,
      cache_enabled: true,
      cache_duration: 300, # seconds
      log_level: 'info',
      max_workers: 4,
      timeout: 30, # seconds
      retry_attempts: 3,
      batch_size: 100
    }
  end
  
  def get_notification_settings
    {
      email_notifications: true,
      email_address: 'admin@inbestia.com',
      alert_threshold: 'medium',
      daily_summary: true,
      weekly_report: true,
      error_alerts: true,
      performance_alerts: true,
      api_limit_alerts: true,
      webhook_url: '',
      slack_enabled: false,
      slack_webhook: ''
    }
  end
  
  def update_user_settings(settings)
    # In production, save to user preferences
    true
  end
  
  def update_api_settings(settings)
    # In production, save to API configuration
    true
  end
  
  def update_notification_settings(settings)
    # In production, save to notification preferences
    true
  end
  
  def update_system_settings(settings)
    # In production, save to system configuration
    # Note: Some settings might require administrator privileges
    true
  end
end