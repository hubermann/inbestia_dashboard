class Api::V1::TimeframesController < ApplicationController
  def config
    render json: {
      success: true,
      data: TimeframeService.config,
      timestamp: Time.current,
      version: "1.0"
    }
  rescue StandardError => e
    Rails.logger.error "Error in timeframes config: #{e.message}"
    render json: {
      success: false,
      error: "Failed to load timeframe configuration",
      timestamp: Time.current
    }, status: :internal_server_error
  end
end 