module Api
  module V1
    class MetricsController < ApplicationController
      def system_metrics
        @api_client = ApiClient.new
        
        # Obtener estado de los proveedores
        provider_response = @api_client.get_provider_status
        providers = provider_response[:success] ? provider_response[:data] : []
        
        # Obtener métricas del sistema
        system_response = @api_client.get_system_metrics
        system_metrics = system_response[:success] ? system_response[:data] : {}
        
        # Obtener métricas de reconciliación
        reconciliation_response = @api_client.get_reconciliation_metrics
        reconciliation_metrics = reconciliation_response[:success] ? reconciliation_response[:data] : []
        
        render json: {
          providers: providers,
          system_metrics: system_metrics,
          reconciliation_metrics: reconciliation_metrics
        }
      end
      
      def provider_status
        @api_client = ApiClient.new
        provider_response = @api_client.get_provider_status
        providers = provider_response[:success] ? provider_response[:data] : []
        
        render json: providers
      end
    end
  end
end