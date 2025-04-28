class AssetDecorator < SimpleDelegator
    def formatted_price
      "$#{number_with_precision(price, precision: 2)}"
    end
    
    def change_class
      change_percent >= 0 ? "text-green-600" : "text-red-600"
    end
    
    def change_indicator
      sign = change_percent >= 0 ? "↑" : "↓"
      "#{sign} #{number_with_precision(change_percent.abs, precision: 2)}%"
    end
    
    def trend_badge_class
      case trend.downcase
      when "bullish"
        "bg-green-100 text-green-800"
      when "bearish"
        "bg-red-100 text-red-800"
      else
        "bg-yellow-100 text-yellow-800"
      end
    end
  end