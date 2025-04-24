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
    
    # Verificar la conexión con la API
    @connection_test = {}

    begin
      # Intentar obtener información sobre la API
      if Rails.application.config.use_mock_api
        # Si estamos en modo simulado, mostrar mensaje informativo
        @connection_test = {
          success: true,
          message: "Usando datos simulados (mock). La API no será contactada.",
          mock: true
        }
      else
        # Intentar conexión real
        response = @api_client.get_info
        @connection_test = {
          success: true,
          message: "Conexión exitosa con la API",
          response: response
        }
      end
    rescue => e
      @connection_test = {
        success: false,
        message: "Error al conectar con la API: #{e.message}",
        error: e.class.name
      }
    end
  end

  def test_api
    @endpoint = params[:endpoint] || 'info'
    @api_client = ApiClient.new
    
    # Obtener información de conexión
    @connection_info = {
      base_url: @api_client.base_url,
      timeout: @api_client.timeout,
      api_key: @api_client.api_key ? "****#{@api_client.api_key[-4..-1]}" : 'none'
    }
    
    begin
      # Asegurarse de que el path tenga el formato correcto
      path = @endpoint.start_with?('/') ? @endpoint : "/#{@endpoint}"
      
      @result = @api_client.get(path)
      @success = true
    rescue => e
      @success = false
      @error = {
        message: e.message,
        class: e.class.name,
        backtrace: e.backtrace[0..5]
      }
    end
    
    # También mostrar el comando curl equivalente
    api_key_part = @api_client.api_key ? "-H \"Authorization: Bearer #{@api_client.api_key}\"" : ""
    @curl_command = "curl -v #{api_key_part} #{@api_client.base_url}/#{@endpoint}"
  end
end