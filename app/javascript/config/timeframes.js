// config/timeframes.js - Single Source of Truth para timeframes en el frontend
// Alineado con TimeframeService de Rails

const TIMEFRAMES = {
  '1m': {
    value: '1m',
    label: '1 Minute',
    displayName: '1 Minuto',
    category: 'short_term',
    weight: 0.1,
    durationSeconds: 60,
    apiFormat: '1m',
    recommendedLimit: 1440,
    maxGapHours: 1
  },
  '5m': {
    value: '5m',
    label: '5 Minutes',
    displayName: '5 Minutos',
    category: 'short_term',
    weight: 0.2,
    durationSeconds: 300,
    apiFormat: '5m',
    recommendedLimit: 576,
    maxGapHours: 1
  },
  '15m': {
    value: '15m',
    label: '15 Minutes',
    displayName: '15 Minutos',
    category: 'short_term',
    weight: 0.3,
    durationSeconds: 900,
    apiFormat: '15m',
    recommendedLimit: 192,
    maxGapHours: 2
  },
  '30m': {
    value: '30m',
    label: '30 Minutes',
    displayName: '30 Minutos',
    category: 'medium_term',
    weight: 0.4,
    durationSeconds: 1800,
    apiFormat: '30m',
    recommendedLimit: 96,
    maxGapHours: 2
  },
  '1h': {
    value: '1h',
    label: '1 Hour',
    displayName: '1 Hora',
    category: 'medium_term',
    weight: 0.5,
    durationSeconds: 3600,
    apiFormat: '1h',
    recommendedLimit: 168,
    maxGapHours: 4
  },
  '4h': {
    value: '4h',
    label: '4 Hours',
    displayName: '4 Horas',
    category: 'medium_term',
    weight: 0.7,
    durationSeconds: 14400,
    apiFormat: '4h',
    recommendedLimit: 180,
    maxGapHours: 12
  },
  '1d': {
    value: '1d',
    label: 'Daily',
    displayName: 'Diario',
    category: 'long_term',
    weight: 1.0,
    durationSeconds: 86400,
    apiFormat: '1d',
    recommendedLimit: 365,
    maxGapHours: 48
  },
  '1w': {
    value: '1w',
    label: 'Weekly',
    displayName: 'Semanal',
    category: 'long_term',
    weight: 1.5,
    durationSeconds: 604800,
    apiFormat: '1w',
    recommendedLimit: 260,
    maxGapHours: 168
  },
  '1M': {
    value: '1M',
    label: 'Monthly',
    displayName: 'Mensual',
    category: 'long_term',
    weight: 2.0,
    durationSeconds: 2592000,
    apiFormat: '1M',
    recommendedLimit: 120,
    maxGapHours: 744
  }
};

const CATEGORIES = {
  'short_term': {
    name: 'Short-term analysis',
    description: 'Análisis de corto plazo',
    timeframes: ['1m', '5m', '15m']
  },
  'medium_term': {
    name: 'Medium-term trends',
    description: 'Tendencias de mediano plazo',
    timeframes: ['30m', '1h', '4h']
  },
  'long_term': {
    name: 'Long-term analysis',
    description: 'Análisis de largo plazo',
    timeframes: ['1d', '1w', '1M']
  }
};

const MULTI_TEMPORAL_SETS = {
  comprehensive: ['1m', '5m', '15m', '1h', '4h', '1d', '1w'],
  standard: ['5m', '15m', '1h', '4h', '1d'],
  minimal: ['1h', '4h', '1d'],
  trading: ['1m', '5m', '15m', '1h'],
  investment: ['1d', '1w', '1M']
};

const DEFAULT_TIMEFRAME = '1h';

// TimeframeService equivalente en JavaScript
class TimeframeService {
  static config() {
    return {
      timeframes: this.timeframesWithFormattedCategories(),
      categories: CATEGORIES,
      multiTemporalSets: MULTI_TEMPORAL_SETS,
      defaultTimeframe: DEFAULT_TIMEFRAME,
      cacheConfig: {
        keyFormat: 'data:{symbol}:{api_timeframe}',
        prefix: 'timeframe_data'
      }
    };
  }

  static validTimeframe(timeframe) {
    return timeframe in TIMEFRAMES;
  }

  static timeframeConfig(timeframe) {
    return TIMEFRAMES[timeframe] || null;
  }

  static normalizeTimeframe(timeframe, defaultTf = DEFAULT_TIMEFRAME) {
    if (this.validTimeframe(timeframe)) {
      return timeframe;
    }
    
    console.warn(`Invalid timeframe '${timeframe}', using default '${defaultTf}'`);
    return defaultTf;
  }

  static allTimeframes() {
    return Object.keys(TIMEFRAMES);
  }

  static timeframesByCategory(category) {
    return CATEGORIES[category]?.timeframes || [];
  }

  static apiFormat(timeframe) {
    const config = this.timeframeConfig(timeframe);
    if (!config) return timeframe;
    
    // Mapear a los formatos que espera Rust
    switch (timeframe) {
      case '1m':
        return 'minute1';
      case '5m':
        return 'minute5';
      case '15m':
        return 'minute15';
      case '30m':
        return 'minute30';
      case '1h':
        return 'hour1';
      case '4h':
        return 'hour4';
      case '1d':
        return 'daily';
      case '1w':
        return 'weekly';
      case '1M':
        return 'monthly';
      default:
        return timeframe;
    }
  }

  static weight(timeframe) {
    const config = this.timeframeConfig(timeframe);
    return config?.weight || 1.0;
  }

  static recommendedLimit(timeframe) {
    const config = this.timeframeConfig(timeframe);
    return config?.recommendedLimit || 100;
  }

  static cacheKey(symbol, timeframe) {
    const normalizedTf = this.normalizeTimeframe(timeframe);
    const apiTf = this.apiFormat(normalizedTf);
    return `data:${symbol}:${apiTf}`;
  }

  static optionsForSelect() {
    return Object.values(TIMEFRAMES).map(config => ({
      label: config.label,
      value: config.value
    }));
  }

  static groupedOptionsForSelect() {
    const result = {};
    Object.entries(CATEGORIES).forEach(([category, config]) => {
      result[config.name] = config.timeframes.map(tf => ({
        label: TIMEFRAMES[tf].label,
        value: tf
      }));
    });
    return result;
  }

  // Helpers para React components
  static getTimeframeLabel(timeframe) {
    const config = this.timeframeConfig(timeframe);
    return config?.label || timeframe;
  }

  static getTimeframeDisplayName(timeframe) {
    const config = this.timeframeConfig(timeframe);
    return config?.displayName || config?.label || timeframe;
  }

  static getCategoryDisplayName(category) {
    return CATEGORIES[category]?.name || category;
  }

  static timeframesWithFormattedCategories() {
    return Object.values(TIMEFRAMES).map(config => ({
      ...config,
      category: this.categoryShortName(config.category)
    }));
  }

  static categoryShortName(category) {
    switch (category) {
      case 'short_term': return 'short';
      case 'medium_term': return 'medium';
      case 'long_term': return 'long';
      default: return category;
    }
  }

  // Async method para obtener configuración del servidor
  static async fetchConfigFromServer() {
    try {
      const response = await fetch('/api/v1/timeframes/config');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.success) {
        return data.data;
      } else {
        throw new Error('Server returned error response');
      }
    } catch (error) {
      console.error('Failed to fetch timeframe config from server:', error);
      // Fallback a configuración local
      return this.config();
    }
  }
}

export {
  TIMEFRAMES,
  CATEGORIES,
  MULTI_TEMPORAL_SETS,
  DEFAULT_TIMEFRAME,
  TimeframeService
};

export default TimeframeService;
