require_relative "boot"

require "rails/all"
require_relative "../lib/middleware/dynamic_cache"

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

module App
  class Application < Rails::Application
    # Initialize configuration defaults for originally generated Rails version.
    config.load_defaults 7.1
    
    # Configuración API inBestia - FIXED
    config.inbestia_api_url = 'http://localhost:8080'  # Forzado para desarrollo
    config.inbestia_api_timeout = 3  # 3 segundos máximo
    config.inbestia_api_key = ENV['INBESTIA_API_KEY'] || 'inbestia2025key'
    config.use_mock_api = false  # Usar API real cuando esté disponible

    # Add middleware directory to autoload paths - COMMENTED OUT TO FIX ZEITWERK ISSUE
    # config.autoload_paths << Rails.root.join('app', 'middleware')

    # Please, add to the `ignore` list any other `lib` subdirectories that do
    # not contain `.rb` files, or that should not be reloaded or eager loaded.
    # Common ones are `templates`, `generators`, or `middleware`, for example.
    config.autoload_lib(ignore: %w(assets tasks))

    # Configuration for the application, engines, and railties goes here.
    #
    # These settings can be overridden in specific environments using the files
    # in config/environments, which are processed later.
    #
    # config.time_zone = "Central Time (US & Canada)"
    # config.eager_load_paths << Rails.root.join("extras")

    # Configuración de middleware personalizado para caché
    config.middleware.insert_before Rack::Runtime, DynamicCache

    # Configuración de seguridad
    config.action_dispatch.default_headers = {
      'X-Frame-Options' => 'SAMEORIGIN',
      'X-XSS-Protection' => '1; mode=block',
      'X-Content-Type-Options' => 'nosniff',
      'Referrer-Policy' => 'strict-origin-when-cross-origin'
    }

    # Configuración de assets
    config.assets.configure do |env|
      env.cache = ActiveSupport::Cache::MemoryStore.new(expires_in: 1.hour)
    end

    # Configuración de ETag y compresión
    # El orden es importante: primero ETag, luego compresión
    config.middleware.insert_after ActionDispatch::Static, Rack::ETag
    config.middleware.insert_after Rack::ETag, Rack::Deflater
  end
end
