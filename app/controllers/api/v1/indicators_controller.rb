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
        
        # Generar tendencia base para consistencia
        base_trend = ['bullish', 'bearish', 'neutral'].sample
        trend_strength = rand(15..45) # Fuerza de la tendencia
        
        requested_indicators.each do |indicator|
          case indicator
          when 'macd'
            result[:macd] = {
              macd_line: generate_random_array(30, -2, 2),
              signal_line: generate_random_array(30, -2, 2),
              histogram: generate_random_array(30, -1, 1)
            }
          when 'rsi'
            # RSI basado en la tendencia base
            case base_trend
            when 'bullish'
              rsi_value = rand(55.0..75.0).round(2)
            when 'bearish'
              rsi_value = rand(25.0..45.0).round(2)
            else
              rsi_value = rand(40.0..60.0).round(2)
            end
            result[:rsi] = [0, rsi_value]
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
            # ADX realista basado en tendencia
            adx_values = generate_random_array(30, trend_strength - 5, trend_strength + 10)
            
            case base_trend
            when 'bullish'
              # +DI mayor que -DI para tendencia alcista
              plus_di = generate_random_array(30, 25, 40)
              minus_di = generate_random_array(30, 10, 25)
            when 'bearish'
              # -DI mayor que +DI para tendencia bajista
              plus_di = generate_random_array(30, 10, 25)
              minus_di = generate_random_array(30, 25, 40)
            else
              # Valores similares para lateral
              base_di = rand(18..28)
              plus_di = generate_random_array(30, base_di - 3, base_di + 3)
              minus_di = generate_random_array(30, base_di - 3, base_di + 3)
            end
            
            result[:adx] = {
              adx: adx_values,
              plus_di: plus_di,
              minus_di: minus_di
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
            # EMA con tendencia direccional
            base_price = rand(100..150)
            ema_values = []
            30.times do |i|
              case base_trend
              when 'bullish'
                base_price += rand(-0.5..1.5)
              when 'bearish'
                base_price += rand(-1.5..0.5)
              else
                base_price += rand(-0.8..0.8)
              end
              ema_values << base_price.round(2)
            end
            result[:ema] = ema_values
          when 'sma'
            # SMA similar a EMA pero menos suave
            base_price = rand(100..150)
            sma_values = []
            30.times do |i|
              case base_trend
              when 'bullish'
                base_price += rand(-0.3..1.2)
              when 'bearish'
                base_price += rand(-1.2..0.3)
              else
                base_price += rand(-0.6..0.6)
              end
              sma_values << base_price.round(2)
            end
            result[:sma] = sma_values
          end
        end
        
        Rails.logger.info "Generated mock trend: #{base_trend} with strength: #{trend_strength}"
        result
      end
      
      def generate_random_array(length, min, max)
        Array.new(length) { rand(min..max) }
      end
    end
  end
end