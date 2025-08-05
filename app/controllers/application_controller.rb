class ApplicationController < ActionController::Base
  include ApiErrorHandler
  
  # Set the default layout for all controllers
  layout 'inbestia_dashboard'
  
  # Authentication
  before_action :require_login
  
  # Helper methods available to all controllers
  helper_method :api_client, :current_user, :logged_in?
  
  private
  
  def api_client
    @api_client ||= ApiClient.new
  end
  
  def require_login
    unless logged_in?
      redirect_to login_path, alert: 'Debes iniciar sesión para acceder'
    end
  end
  
  def logged_in?
    session[:user_id].present?
  end
  
  def current_user
    @current_user ||= { id: session[:user_id], username: session[:username] } if logged_in?
  end
end
