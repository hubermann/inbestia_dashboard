# Este archivo modifica el método get para forzar el uso de la IP directa
# en caso de que haya problemas con la URL configurada

# Reabre la clase ApiClient para modificar su comportamiento
class ApiClient
  # Guarda una referencia al método original
  alias_method :original_get, :get
  
  # Redefine el método get para añadir manejo de fallos con retry automático usando IP directa
  def get(path, params = {})
    # Intenta primero con la configuración actual
    begin
      original_get(path, params)
    rescue ApiConnectionError, ApiResponseError => e
      # Si hay error, verifica si estamos usando ya la IP directa
      if base_url.include?('192.168.65.254')
        # Si ya estamos usando la IP directa, propaga el error
        raise e
      else
        # Intenta de nuevo con la IP directa
        Rails.logger.warn("ApiClient: Error con URL #{base_url}, intentando con IP directa 192.168.65.254")
        
        # Guarda la URL original para restaurarla después
        original_url = @base_url
        
        # Reemplaza temporalmente la URL con la IP directa
        @base_url = 'http://192.168.65.254:8080/api/v1'
        
        begin
          # Intenta de nuevo con la nueva URL
          result = original_get(path, params)
          
          # Si funciona, guarda esta URL como la predeterminada
          Rails.logger.info("ApiClient: Conexión exitosa con IP directa, actualizando configuración")
          Rails.application.config.inbestia_api_url = @base_url
          
          # Devuelve el resultado
          return result
        rescue => retry_error
          # Restaura la URL original
          @base_url = original_url
          
          # Propaga el error original, no el del retry
          raise e
        end
      end
    end
  end
end