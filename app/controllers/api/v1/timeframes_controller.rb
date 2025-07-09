module Api
  module V1
    class TimeframesController < ApplicationController
      def config
        render json: {
          status: "ok",
          message: "Timeframes config endpoint working",
          timestamp: Time.current
        }
      end

      def available
        render json: {
          timeframes: ['1m', '5m', '15m', '1h', '4h', '1d'],
          status: "ok"
        }
      end

      def validate
        timeframe = params[:timeframe]
        
        render json: { 
          valid: true, 
          timeframe: timeframe,
          status: "ok"
        }
      end
    end
  end
end 