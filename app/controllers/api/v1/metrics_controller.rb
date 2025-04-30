module Api
  module V1
    class MetricsController < ApplicationController
      def system_metrics
        metrics = [
          { name: 'CPU Usage', value: 45.2, unit: '%' },
          { name: 'Memory Usage', value: 78.5, unit: '%' },
          { name: 'Disk Usage', value: 32.1, unit: '%' },
          { name: 'Network Traffic', value: 12.3, unit: 'MB/s' }
        ]
        render json: metrics
      end

      def provider_status
        providers = [
          { id: 1, name: 'Provider A', status: 'active', lastUpdate: '2024-03-20 10:30:00' },
          { id: 2, name: 'Provider B', status: 'active', lastUpdate: '2024-03-20 10:25:00' },
          { id: 3, name: 'Provider C', status: 'inactive', lastUpdate: '2024-03-20 09:45:00' }
        ]
        render json: providers
      end
    end
  end
end 