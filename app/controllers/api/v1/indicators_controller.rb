module Api
  module V1
    class IndicatorsController < ApplicationController
      skip_before_action :verify_authenticity_token
      
      def calculate
        symbol = params[:symbol]
        timeframe = params[:timeframe] || 'daily'
        indicators = params[:indicators] || []
        
        # Validación básica
        unless symbol.present?
          render json: { error: 'Symbol is required' }, status: :bad_request
          return
        end
        
        Rails.logger.info "Getting indicators for #{symbol} with timeframe #{timeframe} and indicators: #{indicators.join(', ')}"
        
        # Usar el servicio real de la API
        api_service = InbestiaApiService.instance
        
        begin
          # Obtener indicadores de la API real
          indicators_response = api_service.get_indicators(symbol, timeframe: timeframe, indicators: indicators)
          
          if indicators_response && !indicators_response[:error]
            # Si la respuesta incluye datos de indicadores, devolverlos
            if indicators_response[:indicators]
              render json: {
                success: true,
                symbol: symbol,
                timeframe: timeframe,
                indicators: indicators_response[:indicators]
              }
            else
              # Si la respuesta es directamente los indicadores
              render json: {
                success: true,
                symbol: symbol,
                timeframe: timeframe,
                indicators: indicators_response
              }
            end
          else
            # Si hay un error en la API, devolver datos simulados como fallback
            Rails.logger.warn "API error for indicators, using fallback data: #{indicators_response[:message] if indicators_response}"
            fallback_data = generate_fallback_indicators(symbol, timeframe, indicators)
            render json: fallback_data
          end
          
        rescue => e
          Rails.logger.error "Error fetching indicators: #{e.message}"
          # En caso de error, devolver datos simulados
          fallback_data = generate_fallback_indicators(symbol, timeframe, indicators)
          render json: fallback_data
        end
      end
      
      private
      
      def generate_fallback_indicators(symbol, timeframe, indicators)
        {
          success: true,
          symbol: symbol,
          timeframe: timeframe,
          indicators: generate_mock_indicators(indicators),
          note: "Using fallback data - API not available"
        }
      end
      
      def generate_mock_indicators(requested_indicators)
        result = {}
        
        requested_indicators.each do |indicator|
          case indicator
          when 'macd'
            result[:macd] = {
              macd_line: generate_random_array(30, -2, 2),
              signal_line: generate_random_array(30, -2, 2),
              histogram: generate_random_array(30, -1, 1)
            }
          when 'rsi'
            # Generar un RSI realista (entre 30 y 70 mayormente)
            result[:rsi] = [0, rand(30.0..70.0).round(2)]
          when 'bollinger'
            middle_line = generate_random_array(30, 100, 150)
            upper_line = middle_line.map { |val| val * 1.02 }
            lower_line = middle_line.map { |val| val * 0.98 }
            result[:bollinger] = {
              upper: upper_line,
              middle: middle_line,
              lower: lower_line
            }
          when 'adx'
            result[:adx] = {
              adx: generate_random_array(30, 10, 40),
              plus_di: generate_random_array(30, 15, 35),
              minus_di: generate_random_array(30, 15, 35)
            }
          when 'stochastic'
            result[:stochastic] = {
              k: generate_random_array(30, 20, 80),
              d: generate_random_array(30, 20, 80)
            }
          when 'atr'
            result[:atr] = generate_random_array(30, 1, 5)
          when 'obv'
            result[:obv] = generate_random_array(30, 100000, 500000).map(&:floor)
          when 'cci'
            result[:cci] = generate_random_array(30, -100, 100)
          when 'acc_dist'
            result[:acc_dist] = generate_random_array(30, -500000, 500000).map(&:floor)
          when 'ema'
            result[:ema] = generate_random_array(30, 100, 150)
          when 'sma'
            result[:sma] = generate_random_array(30, 100, 150)
          end
        end
        
        result
      end
      
      def generate_random_array(length, min, max)
        Array.new(length) { rand(min..max) }
      end
    end
  end
end