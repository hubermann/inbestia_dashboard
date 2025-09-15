# frozen_string_literal: true

class ReconciliationChartComponent < ApplicationComponent
  def initialize(title:, value:, icon: nil, color: '#1677ff', trend: nil, subtitle: nil, **options)
    @title = title
    @value = value
    @icon = icon
    @color = color
    @trend = trend
    @subtitle = subtitle
    @options = options
  end

  private

  attr_reader :title, :value, :icon, :color, :trend, :subtitle, :options

  def formatted_value
    case value
    when Numeric
      format_number(value)
    else
      value.to_s
    end
  end

  def trend_color
    return '#8c8c8c' unless trend
    
    if trend.to_s.start_with?('+', '↗')
      '#52c41a'
    elsif trend.to_s.start_with?('-', '↘')
      '#ff4d4f'
    else
      '#8c8c8c'
    end
  end
end
