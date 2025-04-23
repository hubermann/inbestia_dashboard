module ApiErrorHandler
  extend ActiveSupport::Concern

  included do
    rescue_from ApiConnectionError, with: :handle_api_connection_error
    rescue_from ApiResponseError, with: :handle_api_response_error
  end

  private

  def handle_api_connection_error(exception)
    logger.error "API Connection Error: #{exception.message}"
    flash[:alert] = "No se pudo establecer conexión con la API de inBestia. Por favor, inténtelo de nuevo más tarde."
    redirect_to root_path
  end

  def handle_api_response_error(exception)
    logger.error "API Response Error: #{exception.message}"
    flash[:alert] = "Error en la respuesta de la API de inBestia: #{exception.message}. Por favor, inténtelo de nuevo más tarde."
    redirect_to root_path
  end
end

# Definir clases de errores personalizados
class ApiConnectionError < StandardError; end
class ApiResponseError < StandardError; end
