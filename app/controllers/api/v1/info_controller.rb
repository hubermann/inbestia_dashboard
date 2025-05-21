module Api
  module V1
    class InfoController < ApplicationController
      def index
        # Fetch API info from the main API
        begin
          response = Net::HTTP.get_response(URI.parse("#{Rails.application.config.inbestia_api_url}/info"))
          
          if response.code.to_i == 200
            # Parse the response and return it
            data = JSON.parse(response.body)
            render json: data
          else
            # Create a mock response if API is not available
            mock_response = {
              name: "inBestia API",
              version: "0.1.0",
              data_mode: Rails.application.config.use_mock_api ? "mock" : "real",
              description: "API para el análisis y puntuación de activos financieros",
              status: "online but limited"
            }
            render json: mock_response
          end
        rescue => e
          # In case of error, return a mock response indicating the API is offline
          mock_response = {
            name: "inBestia API",
            version: "0.1.0",
            data_mode: Rails.application.config.use_mock_api ? "mock" : "real",
            description: "API para el análisis y puntuación de activos financieros",
            status: "offline",
            error: e.message
          }
          render json: mock_response
        end
      end
    end
  end
end