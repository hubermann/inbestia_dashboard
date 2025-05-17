class ApplicationController < ActionController::Base
  include ApiErrorHandler
  
  # Set the default layout for all controllers
  layout 'inbestia_dashboard'
  
  # Helper methods available to all controllers
  helper_method :api_client
  
  private
  
  def api_client
    @api_client ||= ApiClient.new
  end
end
