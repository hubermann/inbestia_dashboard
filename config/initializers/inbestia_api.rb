# Configuración para la API de inBestia
# En Docker, host.docker.internal permite alcanzar el host desde dentro del contenedor
Rails.application.config.inbestia_api_url = ENV.fetch('INBESTIA_API_URL', 'http://host.docker.internal:8080')
Rails.application.config.inbestia_api_timeout = ENV.fetch('INBESTIA_API_TIMEOUT', 30).to_i
Rails.application.config.inbestia_api_key = ENV.fetch('INBESTIA_API_KEY', 'inbestia2025key')
Rails.application.config.use_mock_api = ENV.fetch('USE_MOCK_API', 'false') == 'true'

# Logging de la configuración
Rails.logger.info("===== CONFIGURACIÓN API INBESTIA =====")
Rails.logger.info("URL API base: #{Rails.application.config.inbestia_api_url}")
Rails.logger.info("API Key configurada: #{Rails.application.config.inbestia_api_key ? 'Sí (******' + Rails.application.config.inbestia_api_key[-4..-1] + ')' : 'No'}")
Rails.logger.info("Modo simulado: #{Rails.application.config.use_mock_api ? 'ACTIVADO - Usando datos generados localmente' : 'Desactivado - Usando API externa'}")
Rails.logger.info("=====================================")
