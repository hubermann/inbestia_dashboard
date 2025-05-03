# This initializer sets up proper JSON error responses for Rails API endpoints

# Ensure that API requests receive proper JSON error responses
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

# Monkey patch Puma to handle errors in a way that generates JSON responses for API routes
module PumaErrorHandler
  def self.included(base)
    base.class_eval do
      alias_method :original_log_error, :log_error

      def log_error(error, env=nil)
        # Call the original method to maintain logging
        original_log_error(error, env)
        
        # Only modify API requests with JSON format
        if env && env['PATH_INFO'].to_s.match?(/^\/api\//) && env['HTTP_ACCEPT'].to_s.include?('application/json')
          error_message = "#{error.class.name}: #{error.message}"
          error_details = {
            error: "Server Error",
            message: error_message,
            status: 500
          }
          
          # Return a proper JSON response
          [500, { 'Content-Type' => 'application/json' }, [error_details.to_json]]
        else
          # Return the default HTML error response for non-API requests
          nil
        end
      end
    end
  end
end

# Apply the monkey patch to Puma's Server class if in the Puma server context
if defined?(::Puma::Server)
  ::Puma::Server.include(PumaErrorHandler)
end
