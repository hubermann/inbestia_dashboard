# Este inicializador asegura que la URL de la API esté correctamente configurada

# Forzamos la URL correcta que sabemos que funciona (sin /api/v1 al final)
Rails.application.config.inbestia_api_url = 'http://host.docker.internal:8080'

# API Key
Rails.application.config.inbestia_api_key = ENV.fetch('INBESTIA_API_KEY', 'inbestia2025key')

# Usamos datos reales por defecto
Rails.application.config.use_mock_api = ENV.fetch('USE_MOCK_API', 'false') == 'true'

# Detalles de depuración
Rails.logger.info("===== CONFIGURACIÓN API INBESTIA =====")
Rails.logger.info("URL API base: #{Rails.application.config.inbestia_api_url}")
Rails.logger.info("API Key configurada: #{Rails.application.config.inbestia_api_key ? 'Sí (******' + Rails.application.config.inbestia_api_key[-4..-1] + ')' : 'No'}")
Rails.logger.info("Modo simulado: #{Rails.application.config.use_mock_api ? 'ACTIVADO - Usando datos generados localmente' : 'Desactivado - Usando API externa'}")
Rails.logger.info("=====================================")
