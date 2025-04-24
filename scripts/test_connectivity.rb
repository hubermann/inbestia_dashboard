#!/usr/bin/env ruby
# Script para diagnosticar problemas de conectividad con la API de inBestia

require_relative '../config/environment'

puts "===== DIAGNÓSTICO DE CONECTIVIDAD API INBESTIA ====="
puts "\nConfiguración actual:"
puts "URL API: #{Rails.application.config.inbestia_api_url}"
puts "API Key: #{Rails.application.config.inbestia_api_key ? 'Configurada' : 'No configurada'}"
puts "Mock API: #{Rails.application.config.use_mock_api ? 'Activado' : 'Desactivado'}"

api_url = Rails.application.config.inbestia_api_url
parsed_url = URI.parse(api_url)
host = parsed_url.host

puts "\n===== VERIFICACIÓN DE HOSTS ====="
puts "Host configurado: #{host}"

begin
  resolved = `getent hosts #{host}`.strip
  if resolved.empty?
    puts "❌ No se pudo resolver '#{host}'"
  else
    puts "✅ Resolución DNS: #{resolved}"
  end
rescue => e
  puts "❌ Error al resolver '#{host}': #{e.message}"
end

puts "\n===== PRUEBA DE PING ====="
begin
  ping_result = `ping -c 1 -W 2 #{host} 2>&1`
  if ping_result.include?('64 bytes from') || ping_result.include?('bytes from')
    puts "✅ Ping exitoso a #{host}"
  else
    puts "❌ Ping falló: #{ping_result.lines.first.strip}"
  end
rescue => e
  puts "❌ Error al hacer ping: #{e.message}"
end

puts "\n===== VERIFICACIÓN DE PUERTO ====="
port = parsed_url.port
puts "Puerto: #{port}"

begin
  require 'socket'
  begin
    Timeout::timeout(2) do
      Socket.tcp(host, port, connect_timeout: 2) { |s| s.close }
      puts "✅ Puerto #{port} abierto en #{host}"
    end
  rescue Timeout::Error, Errno::ECONNREFUSED, Errno::EHOSTUNREACH, SocketError => e
    puts "❌ Puerto #{port} cerrado o no accesible: #{e.class.name}"
  end
rescue => e
  puts "❌ Error al verificar puerto: #{e.message}"
end

puts "\n===== PRUEBA DE ENDPOINTS CON API CLIENT ====="

# Crear una instancia de ApiClient
api_client = ApiClient.new

# Probar endpoint /info (no requiere autenticación)
puts "\nProbando endpoint: /api/v1/info"
begin
  response = api_client.get('info')
  puts "✅ Endpoint /api/v1/info accesible"
  puts "   Respuesta: #{response.class.name}, Claves: #{response.is_a?(Hash) ? response.keys.join(', ') : 'N/A'}"
rescue => e
  puts "❌ Error al acceder a /api/v1/info: #{e.message}"
end

# Probar endpoint que requiere autenticación
puts "\nProbando endpoint: /api/v1/providers/status (requiere autenticación)"
begin
  response = api_client.get('providers/status')
  puts "✅ Endpoint /api/v1/providers/status accesible"
  if response.is_a?(Array)
    puts "   Respuesta: Array con #{response.length} elementos"
  else
    puts "   Respuesta: #{response.class.name}, Claves: #{response.is_a?(Hash) ? response.keys.join(', ') : 'N/A'}"
  end
rescue => e
  puts "❌ Error al acceder a /api/v1/providers/status: #{e.message}"
end

puts "\n===== VERIFICACIÓN DE RUTAS DE LA API ====="
base_url = api_url.chomp('/api/v1').chomp('/')

# Probar acceso a diferentes variantes de la ruta
[
  "#{base_url}/api/v1/info",
  "#{base_url}/api/v1/providers/status",
  "#{base_url}/api/v1/metrics/reconciliation",
].each do |url|
  puts "\nProbando URL: #{url}"
  begin
    command = "curl -s -o /dev/null -w \"%{http_code}\" -H \"Authorization: Bearer #{Rails.application.config.inbestia_api_key}\" #{url}"
    status = `#{command}`.strip
    if status == "200"
      puts "✅ URL accesible (200 OK)"
    elsif status == "401" || status == "403"
      puts "⚠️  Autenticación requerida (#{status})"
    else
      puts "❌ Error de acceso: Código #{status}"
    end
  rescue => e
    puts "❌ Error al hacer curl: #{e.message}"
  end
end

puts "\n===== FIN DEL DIAGNÓSTICO ====="
