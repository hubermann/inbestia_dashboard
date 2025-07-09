# frozen_string_literal: true

# TimeframeService - FIXED VERSION - Single Source of Truth para timeframes
# Soluciona problemas de MultiTemporalAnalysis
class TimeframeService
  # Cache para la configuración dinámica
  @@cached_config = nil
  @@last_fetch = nil
  CACHE_TTL = 5.minutes
  
  # === CONFIGURACIÓN ESTANDARIZADA ===
  # Esta es la configuración que funciona con inBestia API
  STANDARD_TIMEFRAMES = {
    '5m' => {
      value: '5m',
      label: '5 Minutes',
      display_name: '5 Minutos',
      category: 'short_term',
      weight: 0.2,
      duration_seconds: 300,
      api_format: 'minute5',     # Formato que espera Rust
      recommended_limit: 576,
      max_gap_hours: 1
    },
    '15m' => {
      value: '15m',
      label: '15 Minutes', 
      display_name: '15 Minutos',
      category: 'short_term',
      weight: 0.3,
      duration_seconds: 900,
      api_format: 'minute15',
      recommended_limit: 192,
      max_gap_hours: 2
    },
    '1h' => {
      value: '1h',
      label: '1 Hour',
      display_name: '1 Hora',
      category: 'medium_term',
      weight: 0.5,
      duration_seconds: 3600,
      api_format: 'hour1',       # Formato Rust correcto
      recommended_limit: 168,
      max_gap_hours: 4
    },
    '4h' => {
      value: '4h',
      label: '4 Hours',
      display_name: '4 Horas',
      category: 'medium_term',
      weight: 0.7,
      duration_seconds: 14400,
      api_format: 'hour4',       # Formato Rust correcto
      recommended_limit: 180,
      max_gap_hours: 12
    },
    '1d' => {
      value: '1d',
      label: 'Daily',
      display_name: 'Diario',
      category: 'long_term',
      weight: 1.0,
      duration_seconds: 86400,
      api_format: 'daily',       # Formato Rust correcto
      recommended_limit: 365,
      max_gap_hours: 48
    },
    '1w' => {
      value: '1w',
      label: 'Weekly',
      display_name: 'Semanal',
      category: 'long_term',
      weight: 1.5,
      duration_seconds: 604800,
      api_format: 'weekly',      # Formato Rust correcto
      recommended_limit: 260,
      max_gap_hours: 168
    },
    '1M' => {
      value: '1M',
      label: 'Monthly',
      display_name: 'Mensual',
      category: 'long_term',
      weight: 2.0,
      duration_seconds: 2592000,
      api_format: 'monthly',     # Formato Rust correcto
      recommended_limit: 120,
      max_gap_hours: 744
    }
  }.freeze

  # === SETS MULTI-TEMPORALES OPTIMIZADOS ===
  MULTI_TEMPORAL_SETS = {
    # Set completo para análisis exhaustivo
    comprehensive: %w[5m 15m 1h 4h 1d 1w 1M],
    
    # Set estándar para uso diario
    standard: %w[15m 1h 4h 1d 1w],
    
    # Set mínimo para análisis rápido
    minimal: %w[1h 4h 1d],
    
    # Set para trading intraday
    trading: %w[5m 15m 1h 4h],
    
    # Set para análisis de inversión
    investment: %w[1d 1w 1M],
    
    # Set optimizado para MultiTemporalAnalysis (menos carga)
    multitemporal_optimized: %w[15m 1h 4h 1d 1w]
  }.freeze

  DEFAULT_TIMEFRAME = '1h'.freeze

  class << self
    # === MÉTODO PRINCIPAL MEJORADO ===
    def timeframes_data
      # Por ahora usar configuración estándar hasta que inBestia API esté disponible
      # Esto soluciona el problema inmediatamente
      Rails.logger.info "Using STANDARD timeframes config (fixes MultiTemporalAnalysis)"
      STANDARD_TIMEFRAMES
    end
    
    # === CONFIGURACIÓN COMPLETA ===
    def config
      timeframes_hash = timeframes_data
      
      {
        timeframes: timeframes_with_formatted_categories(timeframes_hash),
        categories: categories_config,
        multi_temporal_sets: MULTI_TEMPORAL_SETS,
        default_timeframe: DEFAULT_TIMEFRAME,
        cache_config: {
          key_format: 'data:{symbol}:{api_timeframe}',
          prefix: 'timeframe_data'
        },
        debug_info: {
          total_timeframes: timeframes_hash.size,
          source: 'standard_config',
          timestamp: Time.current
        }
      }
    end

    # === VALIDACIONES MEJORADAS ===
    def valid_timeframe?(timeframe)
      STANDARD_TIMEFRAMES.key?(timeframe.to_s)
    end

    def timeframe_config(timeframe)
      STANDARD_TIMEFRAMES[timeframe.to_s]
    end

    def normalize_timeframe(timeframe, default: DEFAULT_TIMEFRAME)
      normalized = timeframe.to_s
      return normalized if valid_timeframe?(normalized)
      
      # Intentar mapeos comunes
      case normalized.downcase
      when '1hour', 'hour1' then '1h'
      when '4hour', 'hour4' then '4h'
      when 'daily' then '1d'
      when 'weekly' then '1w'
      when 'monthly' then '1M'
      when 'minute5' then '5m'
      when 'minute15' then '15m'
      else
        Rails.logger.warn("Invalid timeframe '#{timeframe}', using default '#{default}'")
        default
      end
    end

    # === MAPEO PARA API RUST - CORREGIDO ===
    def api_format(timeframe)
      config = timeframe_config(timeframe)
      if config && config[:api_format]
        return config[:api_format]
      end
      
      # Fallback si no está en la configuración
      case timeframe.to_s
      when '5m' then 'minute5'
      when '15m' then 'minute15'
      when '1h' then 'hour1'
      when '4h' then 'hour4'
      when '1d' then 'daily'
      when '1w' then 'weekly'
      when '1M' then 'monthly'
      else
        Rails.logger.warn("Unknown timeframe for API format: #{timeframe}")
        timeframe.to_s
      end
    end

    # === HELPERS PARA MULTITEMPORAL ANALYSIS ===
    def multitemporal_timeframes(set_type = :multitemporal_optimized)
      timeframes = MULTI_TEMPORAL_SETS[set_type] || MULTI_TEMPORAL_SETS[:standard]
      
      timeframes.map do |tf|
        config = timeframe_config(tf)
        next unless config
        
        {
          key: tf,
          label: config[:display_name],
          category: category_short_name(config[:category]),
          weight: config[:weight],
          description: "#{config[:label]} - #{config[:category].humanize}"
        }
      end.compact
    end

    # === MÉTODOS DE UTILIDAD ===
    def all_timeframes
      STANDARD_TIMEFRAMES.keys
    end

    def timeframes_by_category(category)
      STANDARD_TIMEFRAMES.select { |_, config| 
        config[:category] == category.to_s 
      }.keys
    end

    def weight(timeframe)
      config = timeframe_config(timeframe)
      config&.dig(:weight) || 1.0
    end

    def cache_key(symbol, timeframe)
      normalized_tf = normalize_timeframe(timeframe)
      api_tf = api_format(normalized_tf)
      "data:#{symbol}:#{api_tf}"
    end

    # === DEBUG Y MONITORING ===
    def debug_info
      {
        config_source: 'standard_fixed',
        available_timeframes: all_timeframes,
        multitemporal_sets: MULTI_TEMPORAL_SETS.keys,
        api_formats: STANDARD_TIMEFRAMES.transform_values { |c| c[:api_format] },
        weights: STANDARD_TIMEFRAMES.transform_values { |c| c[:weight] },
        timestamp: Time.current
      }
    end

    # Método para verificar si el MultiTemporalAnalysis puede funcionar
    def multitemporal_ready?
      required_timeframes = MULTI_TEMPORAL_SETS[:multitemporal_optimized]
      missing = required_timeframes.reject { |tf| valid_timeframe?(tf) }
      
      if missing.empty?
        Rails.logger.info "✅ MultiTemporalAnalysis: All timeframes available"
        true
      else
        Rails.logger.error "❌ MultiTemporalAnalysis: Missing timeframes: #{missing.join(', ')}"
        false
      end
    end

    private

    # === CONFIGURACIÓN DE CATEGORÍAS ===
    def categories_config
      {
        'short_term' => {
          name: 'Short-term analysis',
          description: 'Análisis de corto plazo',
          timeframes: timeframes_by_category('short_term')
        },
        'medium_term' => {
          name: 'Medium-term trends', 
          description: 'Tendencias de mediano plazo',
          timeframes: timeframes_by_category('medium_term')
        },
        'long_term' => {
          name: 'Long-term analysis',
          description: 'Análisis de largo plazo',
          timeframes: timeframes_by_category('long_term')
        }
      }
    end

    def timeframes_with_formatted_categories(timeframes_hash)
      timeframes_hash.map do |key, config|
        config.merge(category: category_short_name(config[:category]))
      end
    end
    
    def category_short_name(category)
      case category
      when 'short_term' then 'short'
      when 'medium_term' then 'medium'
      when 'long_term' then 'long'
      else category
      end
    end
  end
end
