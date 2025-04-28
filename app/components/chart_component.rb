class ChartComponent < ViewComponent::Base
    def initialize(data:, type: :line, title: nil, subtitle: nil, height: "h-80", options: {})
      @data = data
      @type = type.to_sym
      @title = title
      @subtitle = subtitle
      @height = height
      @options = set_default_options.merge(options)
    end
    
    private
    
    def set_default_options
      ChartHelper.standard_chart_options(type: @type)
    end
  end