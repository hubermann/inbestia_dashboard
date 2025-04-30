Rails.application.config.after_initialize do
  # Configuración de Cache-Control para assets estáticos
  Rails.application.config.static_cache_control = 'public, max-age=31536000' # 1 año

  # Configuración de Cache-Control para assets compilados
  Rails.application.config.public_file_server.headers = {
    'Cache-Control' => 'public, max-age=31536000',
    'X-Content-Type-Options' => 'nosniff',
    'X-Frame-Options' => 'DENY',
    'X-XSS-Protection' => '1; mode=block'
  }
end 