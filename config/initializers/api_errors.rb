# Este inicializador configura respuestas de error JSON adecuadas para los endpoints de API

# Asegurar que las solicitudes de API reciban respuestas de error JSON adecuadas
ActionController::Renderers.add :api do |obj, options|
  json = obj.is_a?(String) ? { message: obj } : obj
  
  if json.is_a?(Hash) && json[:error].blank? && options[:status] && options[:status] >= 400
    http_status = options[:status].to_s
    status_message = Rack::Utils::HTTP_STATUS_CODES[options[:status]]
    
    json[:error] = {
      code: http_status,
      status: status_message,
      message: json[:message] || status_message
    }
  end
  
  self.content_type ||= Mime[:json]
  self.response_body = json.to_json
end

# Este patch está comentado porque estaba causando errores al iniciar la aplicación
# Para implementar un manejo de errores personalizado en Puma, es necesario un enfoque diferente

# module PumaErrorHandler
#   def self.included(base)
#     base.class_eval do
#       # Solo si el método existe
#       if method_defined?(:log_error)
#         alias_method :original_log_error, :log_error
# 
#         def log_error(error, env=nil)
#           # Llamar al método original para mantener el registro
#           original_log_error(error, env)
#           
#           # Solo modificar solicitudes de API con formato JSON
#           if env && env['PATH_INFO'].to_s.match?(/^\/api\//) && env['HTTP_ACCEPT'].to_s.include?('application/json')
#             error_message = "#{error.class.name}: #{error.message}"
#             error_details = {
#               error: "Server Error",
#               message: error_message,
#               status: 500
#             }
#             
#             # Devolver una respuesta JSON adecuada
#             [500, { 'Content-Type' => 'application/json' }, [error_details.to_json]]
#           else
#             # Devolver la respuesta de error HTML predeterminada para solicitudes que no son de API
#             nil
#           end
#         end
#       end
#     end
#   end
# end

# Aplicar el patch a la clase Server de Puma si estamos en el contexto del servidor Puma
# if defined?(::Puma::Server)
#   ::Puma::Server.include(PumaErrorHandler)
# end
