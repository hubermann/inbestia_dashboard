module Api
  module V1
    class HistoricalController < ApplicationController
      skip_before_action :verify_authenticity_token
      
      def fetch
        # En una implementación real, esta lógica conectaría con los proveedores de datos
        # Para este ejemplo, usamos datos simulados
        
        symbol = params[:symbol]
        timeframe = params[:timeframe] || 'daily'
        limit = params[:limit].to_i || 30
        
        # Validación básica
        unless symbol.present?
          render json: { error: 'Symbol is required' }, status: :bad_request
          return
        end
        
        # Generar datos históricos de ejemplo
        render json: {
          symbol: symbol,
          timeframe: timeframe,
          data: generate_historical_data(symbol, limit)
        }
      end
      
      private
      
      def generate_historical_data(symbol, limit)
        # Base price depends on the symbol
        base_price = 100 + (symbol.bytes.sum % 200)
        current_price = base_price
        
        Array.new(limit) do |i|
          date = Date.today - (limit - i).days
          
          # Simular movimiento de precio
          current_price = current_price * (1 + (rand(-3.0..3.0) / 100.0))
          open = current_price * (1 + (rand(-1.0..1.0) / 100.0))
          high = [open, current_price].max * (1 + (rand(0.0..1.5) / 100.0))
          low = [open, current_price].min * (1 - (rand(0.0..1.5) / 100.0))
          volume = rand(100000..10000000)
          
          {
            timestamp: date.to_time.to_i,
            date: date.to_s,
            open: open.round(2),
            high: high.round(2),
            low: low.round(2),
            close: current_price.round(2),
            volume: volume
          }
        end
      end
    end
  end
end