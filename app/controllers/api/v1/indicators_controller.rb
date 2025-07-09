module Api
  module V1
    class IndicatorsController < ApplicationController
      require 'timeout'
      require 'socket'
      require 'net/http'
      
      skip_before_action :verify_authenticity_token
      
      def calculate
        symbol = params[:symbol]
        timeframe = params[:timeframe] || 'hour1'  # Default a formato Rust
        indicators = params[:indicators] || []
        
        # Validación básica
        unless symbol.present?
          render json: { error: 'Symbol is required' }, status: :bad_request
          return
        end
        
        # Normalizar timeframe usando TimeframeService
        normalized_timeframe = TimeframeService.normalize_timeframe(timeframe)
        
        Rails.logger.info "Getting indicators for #{symbol} with timeframe #{normalized_timeframe} (original: #{timeframe}) and indicators: #{indicators.join(', ')}"
        
        # FAIL FAST: Si la API no está disponible, usar fallback inmediatamente
        if should_use_fallback?
          Rails.logger.info "Using fallback data immediately - API not available"
          fallback_data = generate_fallback_indicators(symbol, normalized_timeframe, indicators)
          render json: fallback_data
          return
        end
        
        # Intentar la API real con timeout muy corto
        api_service = InbestiaApiService.instance
        
        begin
          # Timeout total de 2 segundos para todo el request
          Timeout.timeout(2) do
            indicators_response = api_service.get_indicators(symbol, timeframe: normalized_timeframe, indicators: indicators)
            
            if indicators_response && !indicators_response[:error] && !indicators_response['error']
              # Si la respuesta incluye datos de indicadores, devolverlos
              if indicators_response[:indicators] || indicators_response['indicators']
                result_indicators = indicators_response[:indicators] || indicators_response['indicators']
                
                render json: {
                  success: true,
                  symbol: symbol,
                  timeframe: normalized_timeframe,
                  indicators: result_indicators,
                  source: 'api',
                  timestamp: Time.current
                }
                return
              end
            end
          end
        rescue Timeout::Error => e
          Rails.logger.warn "API timeout after 2 seconds, using fallback: #{e.message}"
        rescue Net::ReadTimeout, Net::OpenTimeout => e
          Rails.logger.warn "Network timeout: #{e.message}, using fallback"
        rescue => e
          Rails.logger.warn "API error: #{e.message}, using fallback"
        end
        
        # Si llegamos acá, usar fallback
        Rails.logger.info "Using fallback data - API failed or timed out"
        fallback_data = generate_fallback_indicators(symbol, normalized_timeframe, indicators)
        render json: fallback_data
      end
      
      private
      
      # Determina si debe usar fallback inmediatamente
      def should_use_fallback?
        # Si está configurado para usar mock API, usar fallback
        return true if Rails.application.config.use_mock_api
        
        # Si no hay URL de API configurada
        return true unless Rails.application.config.inbestia_api_url.present?
        
        # Check rápido de conectividad (solo para host.docker.internal)
        api_url = Rails.application.config.inbestia_api_url
        if api_url.include?('host.docker.internal')
          begin
            # Test muy rápido de conectividad
            uri = URI(api_url)
            socket = Socket.new(Socket::AF_INET, Socket::SOCK_STREAM)
            socket.connect(Socket.sockaddr_in(uri.port, uri.host))
            socket.close
            return false  # Conexión exitosa
          rescue
            Rails.logger.info "Docker host not reachable, using fallback"
            return true   # No se puede conectar
          end
        end
        
        false  # Intentar API por defecto
      end
      
      def generate_fallback_indicators(symbol, timeframe, indicators)
        {
          success: true,
          symbol: symbol,
          timeframe: timeframe,
          indicators: generate_mock_indicators(indicators),
          source: 'fallback',
          note: "Using fallback data - API not available",
          timestamp: Time.current
        }
      end
      
      def generate_mock_indicators(requested_indicators)
        result = {}
        
        # Generar tendencia base para consistencia
        base_trend = ['bullish', 'bearish', 'neutral'].sample
        trend_strength = rand(20..40) # Fuerza de la tendencia
        
        Rails.logger.info "Generating mock indicators with trend: #{base_trend}, strength: #{trend_strength}"
        
        requested_indicators.each do |indicator|
          case indicator
          when 'rsi'
            # RSI basado en la tendencia base
            case base_trend
            when 'bullish'
              rsi_value = rand(55.0..70.0).round(2)
            when 'bearish'
              rsi_value = rand(30.0..45.0).round(2)
            else
              rsi_value = rand(45.0..55.0).round(2)
            end
            # Formato que espera el frontend: [timestamp, value]
            result[:rsi] = [0, rsi_value]
            
          when 'adx'
            # ADX realista basado en tendencia
            adx_values = generate_realistic_array(30, trend_strength - 5, trend_strength + 10)
            
            case base_trend
            when 'bullish'
              # +DI mayor que -DI para tendencia alcista
              plus_di = generate_realistic_array(30, 25, 35)
              minus_di = generate_realistic_array(30, 15, 25)
            when 'bearish'
              # -DI mayor que +DI para tendencia bajista
              plus_di = generate_realistic_array(30, 15, 25)
              minus_di = generate_realistic_array(30, 25, 35)
            else
              # Valores similares para lateral
              base_di = rand(20..25)
              plus_di = generate_realistic_array(30, base_di - 2, base_di + 2)
              minus_di = generate_realistic_array(30, base_di - 2, base_di + 2)
            end
            
            result[:adx] = {
              adx: adx_values,
              plus_di: plus_di,
              minus_di: minus_di
            }
            
          when 'ema'
            # EMA con tendencia direccional
            base_price = rand(100..150)
            ema_values = []
            30.times do |i|
              case base_trend
              when 'bullish'
                base_price += rand(-0.5..1.2)
              when 'bearish'
                base_price += rand(-1.2..0.5)
              else
                base_price += rand(-0.6..0.6)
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
                base_price += rand(-0.3..1.0)
              when 'bearish'
                base_price += rand(-1.0..0.3)
              else
                base_price += rand(-0.5..0.5)
              end
              sma_values << base_price.round(2)
            end
            result[:sma] = sma_values
            
          when 'macd'
            result[:macd] = {
              macd_line: generate_realistic_array(30, -1, 1),
              signal_line: generate_realistic_array(30, -1, 1),
              histogram: generate_realistic_array(30, -0.5, 0.5)
            }
            
          when 'bollinger'
            middle_line = generate_realistic_array(30, 100, 150)
            upper_line = middle_line.map { |val| (val * 1.02).round(2) }
            lower_line = middle_line.map { |val| (val * 0.98).round(2) }
            result[:bollinger] = {
              upper: upper_line,
              middle: middle_line,
              lower: lower_line
            }
            
          when 'stochastic'
            result[:stochastic] = {
              k: generate_realistic_array(30, 20, 80),
              d: generate_realistic_array(30, 20, 80)
            }
          end
        end
        
        result
      end
      
      def generate_realistic_array(length, min, max)
        Array.new(length) { rand(min.to_f..max.to_f).round(2) }
      end
    end
  end
end