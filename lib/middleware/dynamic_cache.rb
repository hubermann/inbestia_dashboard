require 'digest'

class DynamicCache
  def initialize(app)
    @app = app
  end

  def call(env)
    request = Rack::Request.new(env)

    # Skip cache for timeframes endpoints to avoid recursion
    if request.path.start_with?('/api/v1/timeframes/')
      return @app.call(env)
    end

    status, headers, response = @app.call(env)

    # Configurar headers de caché según el tipo de contenido y ruta
    if request.path.start_with?('/api/')
      # Para endpoints de API
      headers['Cache-Control'] = 'private, max-age=0, must-revalidate'
      headers['ETag'] ||= generate_etag(response)
    elsif request.path.start_with?('/assets/', '/packs/')
      # Para assets compilados
      headers['Cache-Control'] = 'public, max-age=31536000' # 1 año
      headers['ETag'] ||= generate_etag(response)
    elsif html_response?(headers)
      # Para respuestas HTML
      headers['Cache-Control'] = 'private, no-cache, must-revalidate'
      headers['ETag'] ||= generate_etag(response)
    end

    [status, headers, response]
  end

  private

  def html_response?(headers)
    headers['Content-Type']&.include?('text/html')
  end

  def generate_etag(response)
    content = extract_content(response)
    Digest::SHA256.hexdigest(content)
  end

  def extract_content(response)
    case response
    when Array
      response.map(&:to_s).join
    when String
      response
    else
      # Para objetos que pueden tener método body (como Rack::Response)
      if response.respond_to?(:body)
        response.body.to_s
      else
        response.to_s
      end
    end
  end
end 