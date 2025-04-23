# Configuración para la API de inBestia
Rails.application.config.inbestia_api_url = ENV.fetch('INBESTIA_API_URL', 'http://localhost:8080/api/v1')
Rails.application.config.inbestia_api_timeout = ENV.fetch('INBESTIA_API_TIMEOUT', 30).to_i
Rails.application.config.inbestia_api_key = ENV.fetch('INBESTIA_API_KEY', nil)
Rails.application.config.use_mock_api = ENV.fetch('USE_MOCK_API', 'true') == 'true'
