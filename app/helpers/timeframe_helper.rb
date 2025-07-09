# frozen_string_literal: true

module TimeframeHelper
  # Helper para generar opciones de select con timeframes
  def timeframe_options_for_select(selected: nil)
    options_for_select(TimeframeService.options_for_select, selected)
  end

  # Helper para generar opciones agrupadas por categoría
  def grouped_timeframe_options_for_select(selected: nil)
    grouped_options_for_select(TimeframeService.grouped_options_for_select, selected)
  end

  # Helper para mostrar el label de un timeframe
  def timeframe_label(timeframe)
    config = TimeframeService.timeframe_config(timeframe)
    config&.dig(:label) || timeframe
  end

  # Helper para mostrar el nombre de display de un timeframe
  def timeframe_display_name(timeframe)
    config = TimeframeService.timeframe_config(timeframe)
    config&.dig(:display_name) || timeframe_label(timeframe)
  end

  # Helper para mostrar el peso de un timeframe
  def timeframe_weight(timeframe)
    TimeframeService.weight(timeframe)
  end

  # Helper para validar timeframe en formularios
  def valid_timeframe?(timeframe)
    TimeframeService.valid_timeframe?(timeframe)
  end

  # Helper para generar data attributes con información del timeframe
  def timeframe_data_attributes(timeframe)
    config = TimeframeService.timeframe_config(timeframe)
    return {} unless config

    {
      'data-timeframe' => timeframe,
      'data-weight' => config[:weight],
      'data-category' => config[:category],
      'data-duration' => config[:duration_seconds]
    }
  end

  # Helper para generar CSS classes basadas en categoría
  def timeframe_css_classes(timeframe)
    config = TimeframeService.timeframe_config(timeframe)
    return '' unless config

    category = config[:category]
    base_classes = ['timeframe-option']
    
    case category
    when 'short_term'
      base_classes << 'timeframe-short'
    when 'medium_term'
      base_classes << 'timeframe-medium'  
    when 'long_term'
      base_classes << 'timeframe-long'
    end

    base_classes.join(' ')
  end

  # Helper para mostrar tooltip con información del timeframe
  def timeframe_tooltip(timeframe)
    config = TimeframeService.timeframe_config(timeframe)
    return '' unless config

    "#{config[:display_name]} - Peso: #{config[:weight]} - Límite recomendado: #{config[:recommended_limit]} puntos"
  end
end
