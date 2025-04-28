module FormatHelper
    def format_percentage(value, precision: 2, show_plus: false)
      return "N/A" if value.nil?
      
      formatted = number_with_precision(value, precision: precision)
      if value > 0 && show_plus
        "+#{formatted}%"
      else
        "#{formatted}%"
      end
    end
    
    def format_currency(value, precision: 2)
      return "N/A" if value.nil?
      
      "$#{number_with_precision(value, precision: precision)}"
    end
    
    def status_color_class(status)
      case status
      when :success, :online, true
        "bg-green-100 text-green-800"
      when :warning
        "bg-yellow-100 text-yellow-800"
      when :error, :offline, false
        "bg-red-100 text-red-800"
      else
        "bg-gray-100 text-gray-800"
      end
    end
  end