require 'singleton'

class TimeframeService
  include Singleton

  # Configuración centralizada de timeframes
  TIMEFRAME_CONFIG = {
    # Timeframes cortos (intraday)
    '1m' => { 
      api_value: 'minute1', 
      label: '1 Minute', 
      category: 'short', 
      weight: 0.5,
      duration_minutes: 1,
      description: 'Ultra short-term analysis'
    },
    '5m' => { 
      api_value: 'minute5', 
      label: '5 Minutes', 
      category: 'short', 
      weight: 1.0,
      duration_minutes: 5,
      description: 'Short-term momentum'
    },
    '15m' => { 
      api_value: 'minute15', 
      label: '15 Minutes', 
      category: 'short', 
      weight: 1.5,
      duration_minutes: 15,
      description: 'Short-term trends'
    },
    '30m' => { 
      api_value: 'minute30', 
      label: '30 Minutes', 
      category: 'short', 
      weight: 2.0,
      duration_minutes: 30,
      description: 'Short-term analysis'
    },
    
    # Timeframes medios (swing trading)
    '1h' => { 
      api_value: 'hour1', 
      label: '1 Hour', 
      category: 'medium', 
      weight: 2.5,
      duration_minutes: 60,
      description: 'Swing trading timeframe'
    },
    '4h' => { 
      api_value: 'hour4', 
      label: '4 Hours', 
      category: 'medium', 
      weight: 3.0,
      duration_minutes: 240,
      description: 'Medium-term trends'
    },
    
    # Timeframes largos (position trading)
    '1d' => { 
      api_value: 'daily', 
      label: 'Daily', 
      category: 'long', 
      weight: 4.0,
      duration_minutes: 1440,
      description: 'Position trading timeframe'
    },
    '1w' => { 
      api_value: 'weekly', 
      label: 'Weekly', 
      category: 'long', 
      weight: 5.0,
      duration_minutes: 10080,
      description: 'Long-term trends'
    },
    '1M' => { 
      api_value: 'monthly', 
      label: 'Monthly', 
      category: 'long', 
      weight: 6.0,
      duration_minutes: 43200,
      description: 'Long-term analysis'
    }
  }.freeze

  # Sets predefinidos para análisis multi-temporal
  MULTI_TEMPORAL_SETS = {
    # Set completo para análisis exhaustivo
    'complete' => ['1M', '1w', '1d', '4h', '1h', '15m', '5m'],
    
    # Set para swing trading
    'swing' => ['1d', '4h', '1h', '15m'],
    
    # Set para day trading
    'day_trading' => ['1h', '15m', '5m', '1m'],
    
    # Set para position trading
    'position' => ['1M', '1w', '1d', '4h'],
    
    # Set para scalping
    'scalping' => ['5m', '1m'],
    
    # Set para análisis rápido (solo timeframes principales)
    'quick' => ['1d', '1h', '15m']
  }.freeze

  # Categorías de timeframes
  CATEGORIES = {
    'short' => { label: 'Short-term', description: 'Intraday analysis' },
    'medium' => { label: 'Medium-term', description: 'Swing trading' },
    'long' => { label: 'Long-term', description: 'Position trading' }
  }.freeze

  def initialize
    @cache = {}
  end

  # Obtener configuración de un timeframe específico
  def get_timeframe_config(timeframe)
    TIMEFRAME_CONFIG[timeframe.to_s] || default_timeframe_config
  end

  # Mapear timeframe del frontend al formato de la API
  def map_to_api(timeframe)
    config = get_timeframe_config(timeframe)
    config[:api_value]
  end

  # Mapear timeframe de la API al formato del frontend
  def map_from_api(api_timeframe)
    TIMEFRAME_CONFIG.find { |_, config| config[:api_value] == api_timeframe }&.first || '1h'
  end

  # Obtener todos los timeframes disponibles
  def available_timeframes
    TIMEFRAME_CONFIG.keys
  end

  # Obtener timeframes por categoría
  def timeframes_by_category(category)
    TIMEFRAME_CONFIG.select { |_, config| config[:category] == category.to_s }.keys
  end

  # Obtener set de timeframes para análisis multi-temporal
  def get_multi_temporal_set(set_name)
    MULTI_TEMPORAL_SETS[set_name.to_s] || MULTI_TEMPORAL_SETS['complete']
  end

  # Obtener timeframes ordenados por peso (importancia)
  def timeframes_by_weight
    TIMEFRAME_CONFIG.sort_by { |_, config| -config[:weight] }
  end

  # Validar si un timeframe es válido
  def valid_timeframe?(timeframe)
    TIMEFRAME_CONFIG.key?(timeframe.to_s)
  end

  # Obtener timeframes para UI (formato para selectores)
  def timeframes_for_ui
    TIMEFRAME_CONFIG.map do |key, config|
      {
        value: key,
        label: config[:label],
        category: config[:category],
        weight: config[:weight],
        description: config[:description]
      }
    end.sort_by { |tf| -tf[:weight] }
  end

  # Obtener timeframes agrupados por categoría para UI
  def timeframes_grouped_for_ui
    grouped = {}
    CATEGORIES.each do |category_key, category_info|
      grouped[category_key] = {
        label: category_info[:label],
        description: category_info[:description],
        timeframes: timeframes_by_category(category_key).map do |tf|
          config = get_timeframe_config(tf)
          {
            value: tf,
            label: config[:label],
            weight: config[:weight],
            description: config[:description]
          }
        end.sort_by { |t| -t[:weight] }
      }
    end
    grouped
  end

  # Generar cache key consistente para un timeframe
  def cache_key(symbol, timeframe, prefix: 'data')
    api_timeframe = map_to_api(timeframe)
    "#{prefix}:#{symbol.upcase}:#{api_timeframe}"
  end

  # Obtener timeframes recomendados para un tipo de trading
  def recommended_timeframes(trading_type)
    case trading_type.to_s
    when 'scalping'
      ['1m', '5m']
    when 'day_trading'
      ['5m', '15m', '1h']
    when 'swing_trading'
      ['1h', '4h', '1d']
    when 'position_trading'
      ['1d', '1w', '1M']
    else
      ['1d', '1h', '15m'] # default
    end
  end

  # Calcular peso total de un conjunto de timeframes
  def calculate_total_weight(timeframes)
    timeframes.sum { |tf| get_timeframe_config(tf)[:weight] }
  end

  # Obtener timeframe por defecto
  def default_timeframe
    '1h'
  end

  private

  def default_timeframe_config
    TIMEFRAME_CONFIG['1h']
  end

  # Métodos de clase para el controlador API
  class << self
    def config
      {
        timeframes: TIMEFRAME_CONFIG,
        multi_temporal_sets: MULTI_TEMPORAL_SETS,
        categories: CATEGORIES,
        default_timeframe: '1h',
        timestamp: Time.current
      }
    end

    def all_timeframes
      TIMEFRAME_CONFIG.keys
    end

    def categories
      CATEGORIES
    end

    def timeframe_sets
      MULTI_TEMPORAL_SETS
    end

    def valid_timeframe?(timeframe)
      TIMEFRAME_CONFIG.key?(timeframe.to_s)
    end

    def timeframe_info(timeframe)
      TIMEFRAME_CONFIG[timeframe.to_s] || nil
    end
  end
end 