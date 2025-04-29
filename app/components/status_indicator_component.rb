class StatusIndicatorComponent < ViewComponent::Base
    def initialize(status:, label:, size: :medium)
      @status = status.to_s.downcase
      @label = label
      @size = size
    end
    
    def status_class
      base_classes = case @status
                     when 'success', 'online', 'active', 'true'
                       'bg-green-100 text-green-800'
                     when 'warning', 'pending'
                       'bg-yellow-100 text-yellow-800'
                     when 'error', 'offline', 'inactive', 'false'
                       'bg-red-100 text-red-800'
                     else
                       'bg-gray-100 text-gray-800'
                     end
                     
      size_classes = case @size
                     when :small
                       'text-xs px-1.5 py-0.5'
                     when :medium
                       'text-xs px-2 py-1'
                     when :large
                       'text-sm px-3 py-1.5'
                     else
                       'text-xs px-2 py-1'
                     end
                     
      "#{base_classes} rounded-full font-semibold inline-flex items-center #{size_classes}"
    end
  end