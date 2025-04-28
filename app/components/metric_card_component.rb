class MetricCardComponent < ViewComponent::Base
    def initialize(title:, value:, subtitle: nil, percentage: nil, color: nil)
      @title = title
      @value = value
      @subtitle = subtitle
      @percentage = percentage
      @color = color || determine_color(percentage)
    end
    
    private
    
    def determine_color(percentage)
      return nil unless percentage
      if percentage >= 0
        "text-green-600"
      else
        "text-red-600"
      end
    end
  end