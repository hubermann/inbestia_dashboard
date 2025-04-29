module UiHelper
    # Tus métodos de ayuda para UI irán aquí
    def status_badge(status, text = nil)
      status_class = case status.to_s.downcase
                     when 'success', 'online', 'active', 'true'
                       'bg-green-100 text-green-800'
                     when 'warning', 'pending'
                       'bg-yellow-100 text-yellow-800'
                     when 'error', 'offline', 'inactive', 'false'
                       'bg-red-100 text-red-800'
                     else
                       'bg-gray-100 text-gray-800'
                     end
      
      content_tag :span, text || status.to_s.titleize, 
                  class: "px-2 inline-flex text-xs leading-5 font-semibold rounded-full #{status_class}"
    end
    
    def card_wrapper(&block)
      content_tag :div, capture(&block), class: 'border rounded-lg shadow p-6 bg-white'
    end
    
    def progress_bar(value, max = 100, color_class = nil)
      percentage = [(value.to_f / max * 100).to_i, 100].min
      
      color = color_class || if percentage < 30
                              'bg-red-600'
                            elsif percentage < 70
                              'bg-yellow-500'
                            else
                              'bg-green-600'
                            end
      
      content_tag :div, class: 'w-full bg-gray-200 rounded-full h-2.5' do
        content_tag :div, '', class: "#{color} h-2.5 rounded-full", style: "width: #{percentage}%"
      end
    end

    def get_status_color(value, critical_threshold: 80, warning_threshold: 60)
      if value > critical_threshold
        "bg-red-600"
      elsif value > warning_threshold
        "bg-yellow-400"
      else
        "bg-green-600"
      end
    end
  end