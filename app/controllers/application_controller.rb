class ApplicationController < ActionController::Base
  include ApiErrorHandler
  
  # Métodos de ayuda para todo el controlador
  helper_method :api_client
  
  private
  
  def api_client
    @api_client ||= ApiClient.new
  end
end
