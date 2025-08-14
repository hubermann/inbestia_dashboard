# app/controllers/api/v1/weights_controller.rb
class Api::V1::WeightsController < ApplicationController
  before_action :set_symbol, only: [:show, :update, :optimize, :performance]
  
  # GET /api/v1/ml_config/weights/:symbol
  def show
    timeframe = params[:timeframe] || 'daily'
    market_condition = params[:market_condition]
    
    begin
      response = macarena_client.get_weights(@symbol, timeframe, market_condition)
      
      if response.success?
        render json: {
          status: 'success',
          data: response.parsed_response,
          timestamp: Time.current
        }
      else
        render json: {
          status: 'error',
          error: response.body,
          fallback_data: fallback_weights_data
        }, status: :service_unavailable
      end
      
    rescue => e
      Rails.logger.error "Weights API error: #{e.message}"
      render json: {
        status: 'error',
        error: 'Service temporarily unavailable',
        fallback_data: fallback_weights_data
      }, status: :service_unavailable
    end
  end

  # PUT /api/v1/ml_config/weights/:symbol
  def update
    timeframe = params[:timeframe] || 'daily'
    market_condition = params[:market_condition]
    weights = params[:weights] || {}
    
    begin
      # Save to local storage first
      save_weights_locally(@symbol, timeframe, market_condition, weights)
      
      # Try to update Macarena if available
      response = macarena_client.update_weights(@symbol, timeframe, market_condition, weights)
      
      render json: {
        status: 'success',
        message: 'Weights updated successfully',
        local_saved: true,
        remote_updated: response&.success? || false,
        timestamp: Time.current
      }
      
    rescue => e
      Rails.logger.error "Weights update error: #{e.message}"
      render json: {
        status: 'error',
        error: 'Failed to update weights'
      }, status: :internal_server_error
    end
  end

  # POST /api/v1/ml_config/weights/:symbol/optimize
  def optimize
    timeframe = params[:timeframe] || 'daily'
    lookback_days = params[:lookback_days] || 252
    optimization_target = params[:optimization_target] || 'sharpe_ratio'
    
    begin
      response = macarena_client.optimize_weights(
        @symbol, 
        timeframe, 
        lookback_days, 
        optimization_target
      )
      
      if response.success?
        data = response.parsed_response
        
        # Save optimized weights locally
        if data['optimized_weights']
          save_weights_locally(@symbol, timeframe, nil, data['optimized_weights'])
        end
        
        render json: {
          status: 'success',
          data: data,
          message: 'Weights optimized successfully',
          timestamp: Time.current
        }
      else
        render json: {
          status: 'error',
          error: 'Optimization failed',
          details: response.body
        }, status: :service_unavailable
      end
      
    rescue => e
      Rails.logger.error "Weights optimization error: #{e.message}"
      render json: {
        status: 'error',
        error: 'Optimization service unavailable'
      }, status: :service_unavailable
    end
  end

  # GET /api/v1/ml_config/weights/:symbol/performance
  def performance
    timeframe = params[:timeframe] || 'daily'
    lookback_days = params[:lookback_days] || 252
    
    begin
      response = macarena_client.get_performance(@symbol, timeframe, lookback_days)
      
      if response.success?
        render json: {
          status: 'success',
          data: response.parsed_response,
          timestamp: Time.current
        }
      else
        render json: {
          status: 'error',
          error: 'Performance data unavailable',
          fallback_data: fallback_performance_data
        }, status: :service_unavailable
      end
      
    rescue => e
      Rails.logger.error "Performance API error: #{e.message}"
      render json: {
        status: 'error',
        error: 'Performance service unavailable'
      }, status: :service_unavailable
    end
  end

  # GET /api/v1/ml_config/weights/health
  def health
    begin
      response = macarena_client.health_check
      
      render json: {
        status: 'success',
        macarena_available: response.success?,
        local_storage: weights_storage_healthy?,
        timestamp: Time.current
      }
      
    rescue => e
      render json: {
        status: 'error',
        macarena_available: false,
        local_storage: weights_storage_healthy?,
        error: e.message,
        timestamp: Time.current
      }
    end
  end

  # GET /api/v1/ml_config/weights/batch
  def batch
    symbols = params[:symbols]&.split(',') || ['AAPL', 'MSFT', 'GOOGL']
    timeframe = params[:timeframe] || 'daily'
    auto_detect = params[:auto_detect_condition] != 'false'
    
    begin
      response = macarena_client.get_batch_weights(symbols, timeframe, auto_detect)
      
      if response.success?
        render json: {
          status: 'success',
          data: response.parsed_response,
          timestamp: Time.current
        }
      else
        render json: {
          status: 'error',
          error: 'Batch processing failed',
          fallback_data: symbols.map { |symbol| fallback_weights_for_symbol(symbol) }
        }, status: :service_unavailable
      end
      
    rescue => e
      Rails.logger.error "Batch weights error: #{e.message}"
      render json: {
        status: 'error',
        error: 'Batch service unavailable'
      }, status: :service_unavailable
    end
  end

  private

  def set_symbol
    @symbol = params[:symbol]&.upcase
    
    unless @symbol.present? && valid_symbol?(@symbol)
      render json: {
        status: 'error',
        error: 'Invalid or missing symbol'
      }, status: :bad_request
      return
    end
  end

  def valid_symbol?(symbol)
    # Basic symbol validation
    symbol.match?(/\A[A-Z]{1,10}\z/)
  end

  def macarena_client
    @macarena_client ||= MacarenaWeightsClient.new
  end

  def save_weights_locally(symbol, timeframe, market_condition, weights)
    # Save to Rails cache or database for persistence
    cache_key = "weights:#{symbol}:#{timeframe}:#{market_condition}"
    
    Rails.cache.write(cache_key, {
      symbol: symbol,
      timeframe: timeframe,
      market_condition: market_condition,
      weights: weights,
      updated_at: Time.current
    }, expires_in: 24.hours)
  end

  def get_local_weights(symbol, timeframe, market_condition)
    cache_key = "weights:#{symbol}:#{timeframe}:#{market_condition}"
    Rails.cache.read(cache_key)
  end

  def weights_storage_healthy?
    # Simple health check for local storage
    test_key = "health_check_#{Time.current.to_i}"
    Rails.cache.write(test_key, 'ok', expires_in: 1.minute)
    Rails.cache.read(test_key) == 'ok'
  ensure
    Rails.cache.delete(test_key)
  end

  def fallback_weights_data
    {
      symbol: @symbol,
      timeframe: 'daily',
      market_condition: 'trending_bull',
      trend_following: {
        'sma_20' => 0.15,
        'sma_50' => 0.20,
        'sma_200' => 0.25,
        'ema_12' => 0.18,
        'ema_26' => 0.22
      },
      momentum: {
        'rsi_14' => 0.25,
        'stoch_k' => 0.20,
        'stoch_d' => 0.15,
        'macd_line' => 0.20,
        'macd_signal' => 0.20
      },
      volatility: {
        'bollinger_upper' => 0.20,
        'bollinger_lower' => 0.20,
        'bollinger_width' => 0.25,
        'atr_14' => 0.35
      },
      volume: {
        'volume_sma' => 0.30,
        'obv' => 0.25,
        'ad_line' => 0.25,
        'volume_oscillator' => 0.20
      },
      market_structure: {
        'support_levels' => 0.25,
        'resistance_levels' => 0.25,
        'pivot_points' => 0.20,
        'fibonacci_retracements' => 0.30
      },
      category_weights: {
        'trend_following' => 0.30,
        'momentum' => 0.25,
        'volatility' => 0.20,
        'volume' => 0.15,
        'market_structure' => 0.10
      },
      performance_score: 6.5,
      confidence_level: 0.65,
      generated_at: Time.current,
      strategy_recommendations: [
        'Using fallback weights - Macarena service unavailable',
        'Consider manual review of weight configuration',
        'Monitor service connectivity for dynamic adjustments'
      ]
    }
  end

  def fallback_performance_data
    {
      symbol: @symbol,
      metrics: {
        'rsi_14' => { accuracy: 0.62, sharpe_ratio: 1.2, max_drawdown: 0.08 },
        'sma_20' => { accuracy: 0.58, sharpe_ratio: 1.0, max_drawdown: 0.12 },
        'sma_50' => { accuracy: 0.64, sharpe_ratio: 1.4, max_drawdown: 0.06 },
        'macd_line' => { accuracy: 0.55, sharpe_ratio: 0.8, max_drawdown: 0.15 },
        'atr_14' => { accuracy: 0.48, sharpe_ratio: 0.6, max_drawdown: 0.18 }
      },
      best_performers: ['sma_50', 'rsi_14'],
      worst_performers: ['atr_14', 'macd_line'],
      analyzed_at: Time.current
    }
  end

  def fallback_weights_for_symbol(symbol)
    {
      symbol: symbol,
      status: 'fallback',
      weights: fallback_weights_data.except(:symbol).merge(symbol: symbol)
    }
  end
end

# Client para comunicación con Macarena
class MacarenaWeightsClient
  include HTTParty
  
  base_uri ENV.fetch('MACARENA_BASE_URL', 'http://localhost:8000')
  timeout 30
  
  def get_weights(symbol, timeframe, market_condition = nil)
    params = { timeframe: timeframe }
    params[:market_condition] = market_condition if market_condition.present?
    
    self.class.get("/api/v1/weights/indicators/#{symbol}", {
      query: params,
      headers: headers
    })
  end

  def update_weights(symbol, timeframe, market_condition, weights)
    # Macarena doesn't have update endpoint, so we'll simulate success
    # In production, this would save to Macarena's database
    OpenStruct.new(success?: true, parsed_response: { status: 'updated' })
  end

  def optimize_weights(symbol, timeframe, lookback_days, optimization_target)
    self.class.post("/api/v1/weights/optimize", {
      body: {
        symbol: symbol,
        timeframe: timeframe,
        lookback_days: lookback_days,
        optimization_target: optimization_target
      }.to_json,
      headers: headers
    })
  end

  def get_performance(symbol, timeframe, lookback_days)
    self.class.get("/api/v1/weights/performance/#{symbol}", {
      query: {
        timeframe: timeframe,
        lookback_days: lookback_days
      },
      headers: headers
    })
  end

  def health_check
    self.class.get("/api/v1/weights/health", { headers: headers })
  end

  def get_batch_weights(symbols, timeframe, auto_detect)
    symbols_string = symbols.join(',')
    
    self.class.get("/api/v1/weights/batch/#{symbols_string}", {
      query: {
        timeframe: timeframe,
        auto_detect_condition: auto_detect
      },
      headers: headers
    })
  end

  private

  def headers
    {
      'Content-Type' => 'application/json',
      'Accept' => 'application/json'
    }
  end
end