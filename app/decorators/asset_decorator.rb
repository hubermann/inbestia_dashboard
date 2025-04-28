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

    def volume_formatted
      number_to_human(volume, precision: 2, significant: true)
    end
    
    def market_cap_formatted
      return "N/A" if market_cap.nil? || market_cap == "N/A"
      number_to_human(market_cap, precision: 2, significant: true)
    end
    
    def score_color
      score = total_score.to_f
      
      if score >= 7.0
        "text-green-600"
      elsif score >= 4.0
        "text-yellow-600"
      else
        "text-red-600"
      end
    end
    
    def operation_type
      # Determinar tipo de operación según el score
      score = total_score.to_f
      
      if score >= 7.0
        "Long"
      elsif score <= 3.0
        "Short"
      else
        "Hold"
      end
    end
  end