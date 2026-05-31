# Script temporal para debuggear configuración de inBestia API
# Ejecutar en la consola de Rails: rails runner debug_inbestia_config.rb

puts "=" * 50
puts "DEBUG: Configuración API inBestia"
puts "=" * 50

# Verificar variables de entorno
puts "\n1. VARIABLES DE ENTORNO:"
puts "INBESTIA_API_URL: #{ENV['INBESTIA_API_URL'] || 'NO CONFIGURADA (usando default)'}"
puts "INBESTIA_API_TIMEOUT: #{ENV['INBESTIA_API_TIMEOUT'] || 'NO CONFIGURADA (usando default)'}"
puts "INBESTIA_API_KEY: #{ENV['INBESTIA_API_KEY'] ? 'CONFIGURADA (******' + ENV['INBESTIA_API_KEY'][-4..-1] + ')' : 'NO CONFIGURADA (usando default)'}"
puts "USE_MOCK_API: #{ENV['USE_MOCK_API'] || 'NO CONFIGURADA (usando default)'}"

# Verificar configuración de Rails
puts "\n2. CONFIGURACIÓN DE RAILS:"
puts "inbestia_api_url: #{Rails.application.config.respond_to?(:inbestia_api_url) ? Rails.application.config.inbestia_api_url : 'NO CONFIGURADA'}"
puts "inbestia_api_timeout: #{Rails.application.config.respond_to?(:inbestia_api_timeout) ? Rails.application.config.inbestia_api_timeout : 'NO CONFIGURADA'}"
puts "inbestia_api_key: #{Rails.application.config.respond_to?(:inbestia_api_key) && Rails.application.config.inbestia_api_key ? 'CONFIGURADA (******' + Rails.application.config.inbestia_api_key[-4..-1] + ')' : 'NO CONFIGURADA'}"
puts "use_mock_api: #{Rails.application.config.respond_to?(:use_mock_api) ? Rails.application.config.use_mock_api : 'NO CONFIGURADA'}"

# Test de conectividad (solo si no está en modo mock)
use_mock = ENV['USE_MOCK_API'] == 'true'
unless use_mock
  puts "\n3. TEST DE CONECTIVIDAD:"
  begin
    require 'net/http'
    api_url = ENV['INBESTIA_API_URL'] || 'http://localhost:8080'
    uri = URI(api_url)
    
    puts "Probando conexión a: #{uri}"
    
    http = Net::HTTP.new(uri.host, uri.port)
    http.use_ssl = uri.scheme == 'https'
    http.open_timeout = 5
    http.read_timeout = 5
    
    response = http.get('/')
    puts "✅ Conexión exitosa - Status: #{response.code}"
    
  rescue StandardError => e
    puts "❌ Error de conexión: #{e.message}"
    puts "   Posibles causas:"
    puts "   - El servicio no está ejecutándose"
    puts "   - URL incorrecta"
    puts "   - Problemas de red/firewall"
  end
else
  puts "\n3. MODO MOCK ACTIVADO - Saltando test de conectividad"
end

puts "\n4. RECOMENDACIONES:"
if use_mock
  puts "✅ Estás en modo MOCK - perfecto para desarrollo"
else
  puts "⚠️  Estás en modo PRODUCCIÓN - asegúrate de que la API externa esté disponible"
end

puts "=" * 50
