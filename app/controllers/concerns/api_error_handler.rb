module ApiErrorHandler
  extend ActiveSupport::Concern

  included do
    rescue_from StandardError, with: :handle_standard_error
    rescue_from ApiConnectionError, with: :handle_api_connection_error
    rescue_from ApiResponseError, with: :handle_api_response_error
  end

  private

  def handle_standard_error(exception)
    logger.error "Unhandled Error: #{exception.class.name} - #{exception.message}"
    logger.error exception.backtrace.join("\n") if exception.backtrace
    
    respond_to do |format|
      format.html do
        flash[:alert] = "Ha ocurrido un error. Por favor, inténtelo de nuevo más tarde."
        redirect_to root_path
      end
      format.json do
        render json: { error: "Internal server error", message: exception.message }, status: :internal_server_error
      end
    end
  end

  def handle_api_connection_error(exception)
    logger.error "API Connection Error: #{exception.message}"
    
    respond_to do |format|
      format.html do
        flash[:alert] = "No se pudo establecer conexión con la API de inBestia. Por favor, inténtelo de nuevo más tarde."
        redirect_to root_path
      end
      format.json do
        render json: { error: "API Connection Error", message: exception.message }, status: :service_unavailable
      end
    end
  end

  def handle_api_response_error(exception)
    logger.error "API Response Error: #{exception.message}"
    
    respond_to do |format|
      format.html do
        flash[:alert] = "Error en la respuesta de la API de inBestia: #{exception.message}. Por favor, inténtelo de nuevo más tarde."
        redirect_to root_path
      end
      format.json do
        render json: { error: "API Response Error", message: exception.message }, status: :unprocessable_entity
      end
    end
  end
end

# Definir clases de errores personalizados
class ApiConnectionError < StandardError; end
class ApiResponseError < StandardError; end
