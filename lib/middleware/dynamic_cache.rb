require 'digest'

class DynamicCache
  def initialize(app)
    @app = app
  end

  def call(env)
    status, headers, response = @app.call(env)
    request = Rack::Request.new(env)

    # Configurar headers de caché según el tipo de contenido y ruta
    if request.path.start_with?('/api/')
      # Para endpoints de API
      headers['Cache-Control'] = 'private, max-age=0, must-revalidate'
      headers['ETag'] ||= generate_etag(response.body)
    elsif request.path.start_with?('/assets/', '/packs/')
      # Para assets compilados
      headers['Cache-Control'] = 'public, max-age=31536000' # 1 año
      headers['ETag'] ||= generate_etag(response.body)
    elsif html_response?(headers)
      # Para respuestas HTML
      headers['Cache-Control'] = 'private, no-cache, must-revalidate'
      headers['ETag'] ||= generate_etag(response.body)
    end

    [status, headers, response]
  end

  private

  def html_response?(headers)
    headers['Content-Type']&.include?('text/html')
  end

  def generate_etag(body)
    Digest::SHA256.hexdigest(body.to_s)
  end
end 