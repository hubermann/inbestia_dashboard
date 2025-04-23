# Configuración para la API de inBestia
Rails.application.config.inbestia_api_url = ENV.fetch('INBESTIA_API_URL', 'http://localhost:8080')
Rails.application.config.inbestia_api_timeout = ENV.fetch('INBESTIA_API_TIMEOUT', 30).to_i
