// Configuración centralizada de timeframes para el frontend
// Esta configuración se sincroniza con el TimeframeService de Rails

export const TIMEFRAME_CONFIG = {
  // Timeframes cortos (intraday)
  '1m': { 
    apiValue: 'minute1', 
    label: '1 Minute', 
    category: 'short', 
    weight: 0.5,
    durationMinutes: 1,
    description: 'Ultra short-term analysis'
  },
  '5m': { 
    apiValue: 'minute5', 
    label: '5 Minutes', 
    category: 'short', 
    weight: 1.0,
    durationMinutes: 5,
    description: 'Short-term momentum'
  },
  '15m': { 
    apiValue: 'minute15', 
    label: '15 Minutes', 
    category: 'short', 
    weight: 1.5,
    durationMinutes: 15,
    description: 'Short-term trends'
  },
  '30m': { 
    apiValue: 'minute30', 
    label: '30 Minutes', 
    category: 'short', 
    weight: 2.0,
    durationMinutes: 30,
    description: 'Short-term analysis'
  },
  
  // Timeframes medios (swing trading)
  '1h': { 
    apiValue: 'hour1', 
    label: '1 Hour', 
    category: 'medium', 
    weight: 2.5,
    durationMinutes: 60,
    description: 'Swing trading timeframe'
  },
  '4h': { 
    apiValue: 'hour4', 
    label: '4 Hours', 
    category: 'medium', 
    weight: 3.0,
    durationMinutes: 240,
    description: 'Medium-term trends'
  },
  
  // Timeframes largos (position trading)
  '1d': { 
    apiValue: 'daily', 
    label: 'Daily', 
    category: 'long', 
    weight: 4.0,
    durationMinutes: 1440,
    description: 'Position trading timeframe'
  },
  '1w': { 
    apiValue: 'weekly', 
    label: 'Weekly', 
    category: 'long', 
    weight: 5.0,
    durationMinutes: 10080,
    description: 'Long-term trends'
  },
  '1M': { 
    apiValue: 'monthly', 
    label: 'Monthly', 
    category: 'long', 
    weight: 6.0,
    durationMinutes: 43200,
    description: 'Long-term analysis'
  }
};

// Sets predefinidos para análisis multi-temporal
export const MULTI_TEMPORAL_SETS = {
  // Set completo para análisis exhaustivo
  'complete': ['1M', '1w', '1d', '4h', '1h', '15m', '5m'],
  
  // Set para swing trading
  'swing': ['1d', '4h', '1h', '15m'],
  
  // Set para day trading
  'day_trading': ['1h', '15m', '5m', '1m'],
  
  // Set para position trading
  'position': ['1M', '1w', '1d', '4h'],
  
  // Set para scalping
  'scalping': ['5m', '1m'],
  
  // Set para análisis rápido (solo timeframes principales)
  'quick': ['1d', '1h', '15m']
};

// Categorías de timeframes
export const CATEGORIES = {
  'short': { label: 'Short-term', description: 'Intraday analysis' },
  'medium': { label: 'Medium-term', description: 'Swing trading' },
  'long': { label: 'Long-term', description: 'Position trading' }
};

// Clase helper para manejar timeframes
export class TimeframeHelper {
  static getConfig(timeframe) {
    return TIMEFRAME_CONFIG[timeframe] || TIMEFRAME_CONFIG['1h'];
  }

  static mapToApi(timeframe) {
    const config = this.getConfig(timeframe);
    return config.apiValue;
  }

  static mapFromApi(apiTimeframe) {
    const entry = Object.entries(TIMEFRAME_CONFIG).find(([_, config]) => config.apiValue === apiTimeframe);
    return entry ? entry[0] : '1h';
  }

  static isValid(timeframe) {
    return TIMEFRAME_CONFIG.hasOwnProperty(timeframe);
  }

  static getAvailableTimeframes() {
    return Object.entries(TIMEFRAME_CONFIG).map(([key, config]) => ({
      value: key,
      label: config.label,
      category: config.category,
      weight: config.weight,
      description: config.description
    })).sort((a, b) => b.weight - a.weight);
  }

  static getTimeframesByCategory(category) {
    return Object.entries(TIMEFRAME_CONFIG)
      .filter(([_, config]) => config.category === category)
      .map(([key, config]) => ({
        value: key,
        label: config.label,
        weight: config.weight,
        description: config.description
      }))
      .sort((a, b) => b.weight - a.weight);
  }

  static getMultiTemporalSet(setName) {
    return MULTI_TEMPORAL_SETS[setName] || MULTI_TEMPORAL_SETS['complete'];
  }

  static getRecommendedTimeframes(tradingType) {
    switch (tradingType) {
      case 'scalping':
        return ['1m', '5m'];
      case 'day_trading':
        return ['5m', '15m', '1h'];
      case 'swing_trading':
        return ['1h', '4h', '1d'];
      case 'position_trading':
        return ['1d', '1w', '1M'];
      default:
        return ['1d', '1h', '15m'];
    }
  }

  static calculateTotalWeight(timeframes) {
    return timeframes.reduce((total, tf) => total + this.getConfig(tf).weight, 0);
  }

  static getDefaultTimeframe() {
    return '1h';
  }

  static generateCacheKey(symbol, timeframe, prefix = 'data') {
    const apiTimeframe = this.mapToApi(timeframe);
    return `${prefix}:${symbol.toUpperCase()}:${apiTimeframe}`;
  }

  // Función para cargar configuración desde el servidor
  static async loadFromServer() {
    try {
      const response = await fetch('/api/v1/timeframes/config');
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Actualizar configuración local con datos del servidor
          Object.assign(TIMEFRAME_CONFIG, data.timeframes);
          Object.assign(MULTI_TEMPORAL_SETS, data.multi_temporal_sets);
          Object.assign(CATEGORIES, data.categories);
          return true;
        }
      }
    } catch (error) {
      console.warn('Failed to load timeframes config from server:', error);
    }
    return false;
  }

  // Función para validar timeframe en el servidor
  static async validateTimeframe(timeframe) {
    try {
      const response = await fetch(`/api/v1/timeframes/validate?timeframe=${encodeURIComponent(timeframe)}`);
      if (response.ok) {
        const data = await response.json();
        return data.success && data.valid;
      }
    } catch (error) {
      console.warn('Failed to validate timeframe:', error);
    }
    return this.isValid(timeframe); // Fallback a validación local
  }
}

// Exportar configuración por defecto
export const DEFAULT_TIMEFRAME = '1h';
export const DEFAULT_MULTI_TEMPORAL_SET = 'complete';

// Función para inicializar la configuración
export async function initializeTimeframes() {
  // Intentar cargar configuración desde el servidor
  const loaded = await TimeframeHelper.loadFromServer();
  if (loaded) {
    console.log('Timeframes configuration loaded from server');
  } else {
    console.log('Using local timeframes configuration');
  }
}

// Auto-inicializar cuando se importa el módulo
if (typeof window !== 'undefined') {
  initializeTimeframes();
} 