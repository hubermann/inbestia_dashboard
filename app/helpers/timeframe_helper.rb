module TimeframeHelper
  def timeframe_service
    @timeframe_service ||= TimeframeService.instance
  end
  
  def available_timeframes
    timeframe_service.timeframes_for_ui
  end
  
  def timeframes_grouped_by_category
    timeframe_service.timeframes_grouped_for_ui
  end
  
  def timeframe_label(timeframe)
    config = timeframe_service.get_timeframe_config(timeframe)
    config[:label]
  end
  
  def timeframe_category_label(category)
    TimeframeService::CATEGORIES[category.to_s]&.dig(:label) || category.to_s.titleize
  end
  
  def timeframe_description(timeframe)
    config = timeframe_service.get_timeframe_config(timeframe)
    config[:description]
  end
  
  def timeframe_weight(timeframe)
    config = timeframe_service.get_timeframe_config(timeframe)
    config[:weight]
  end
  
  def valid_timeframe?(timeframe)
    timeframe_service.valid_timeframe?(timeframe)
  end
  
  def default_timeframe
    timeframe_service.default_timeframe
  end
  
  def multi_temporal_sets
    TimeframeService::MULTI_TEMPORAL_SETS
  end
  
  def recommended_timeframes(trading_type)
    timeframe_service.recommended_timeframes(trading_type)
  end
  
  # Helper para generar opciones de select con timeframes agrupados
  def timeframe_select_options(grouped: false)
    if grouped
      timeframes_grouped_by_category.map do |category, data|
        [
          data[:label],
          data[:timeframes].map { |tf| [tf[:label], tf[:value]] }
        ]
      end
    else
      available_timeframes.map { |tf| [tf[:label], tf[:value]] }
    end
  end
  
  # Helper para generar opciones de checkbox con timeframes
  def timeframe_checkbox_options
    available_timeframes.map do |tf|
      {
        value: tf[:value],
        label: tf[:label],
        category: tf[:category],
        weight: tf[:weight],
        description: tf[:description]
      }
    end
  end
  
  # Helper para mostrar badge de categoría de timeframe
  def timeframe_category_badge(category)
    color = case category.to_s
    when 'short' then 'blue'
    when 'medium' then 'green'
    when 'long' then 'purple'
    else 'default'
    end
    
    content_tag :span, timeframe_category_label(category), 
                class: "badge badge-#{color} text-xs"
  end
  
  # Helper para mostrar peso de timeframe
  def timeframe_weight_badge(timeframe)
    weight = timeframe_weight(timeframe)
    color = case weight
    when 0..1 then 'gray'
    when 1..2 then 'blue'
    when 2..3 then 'green'
    when 3..4 then 'yellow'
    when 4..5 then 'orange'
    else 'red'
    end
    
    content_tag :span, weight.to_s, 
                class: "badge badge-#{color} text-xs",
                title: "Weight: #{weight}"
  end
end 