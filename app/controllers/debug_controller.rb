class DebugController < ApplicationController
  def index
    @config = {
      use_mock_api: Rails.application.config.use_mock_api,
      inbestia_api_url: Rails.application.config.inbestia_api_url,
      inbestia_api_timeout: Rails.application.config.inbestia_api_timeout,
      inbestia_api_key_set: Rails.application.config.inbestia_api_key.present?,
      environment: Rails.env
    }
    
    @api_client = ApiClient.new
    
    # Verificar la conexión con la API (solo si no está usando datos simulados)
    @connection_test = {}
    unless Rails.application.config.use_mock_api
      begin
        # Intentar obtener información sobre la API - modificamos para usar un método público
        response = @api_client.get_info
        @connection_test = {
          success: true,
          message: "Conexión exitosa con la API",
          response: response
        }
      rescue => e
        @connection_test = {
          success: false,
          message: "Error al conectar con la API: #{e.message}",
          error: e.class.name
        }
      end
    end
  end
end