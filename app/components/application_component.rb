# frozen_string_literal: true

class ApplicationComponent < ViewComponent::Base
  private

  def theme_class(theme = 'light')
    theme == 'dark' ? 'dark-theme' : 'light-theme'
  end

  def status_color(status)
    case status.to_s.downcase
    when 'active', 'operational', 'healthy', 'success'
      '#52c41a'
    when 'warning', 'degraded'
      '#faad14'
    when 'error', 'failed', 'critical'
      '#ff4d4f'
    else
      '#8c8c8c'
    end
  end

  def format_percentage(value)
    return '0%' unless value
    "#{value.to_f.round(1)}%"
  end

  def format_number(value)
    return '0' unless value
    value.to_s.reverse.gsub(/(\d{3})(?=\d)/, '\\1,').reverse
  end
end