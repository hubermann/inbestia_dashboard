require_relative "boot"

require "rails/all"

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

module App
  class Application < Rails::Application
    # Initialize configuration defaults for originally generated Rails version.
    config.load_defaults 7.1
    
    # Configuración API inBestia
    config.inbestia_api_url = ENV['INBESTIA_API_URL'] || 'http://localhost:8000/api/v1'
    config.inbestia_api_timeout = (ENV['INBESTIA_API_TIMEOUT'] || 30).to_i
    config.inbestia_api_key = ENV['INBESTIA_API_KEY']
    config.use_mock_api = ENV['USE_MOCK_API'] == 'true' || Rails.env.development?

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
  end
end
