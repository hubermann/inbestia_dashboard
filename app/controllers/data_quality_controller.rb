class DataQualityController < ApplicationController
  def show
    @api_client = ApiClient.new
    
    # Obtener métricas de calidad de datos
    quality_response = @api_client.get_data_quality_metrics
    @quality_metrics = quality_response[:success] ? quality_response[:data] : {}
  end
  
  def comparison
    @api_client = ApiClient.new
    
    # Parámetros para la comparación
    @symbol = params[:symbol] || 'AAPL'
    @timeframe = params[:timeframe] || 'daily'
    @start_date = params[:start_date] || (Date.today - 30.days).to_s
    @end_date = params[:end_date] || Date.today.to_s
    
    # Obtener datos de comparación entre proveedores
    comparison_response = @api_client.get_provider_comparison(
      symbol: @symbol,
      start_date: @start_date,
      end_date: @end_date,
      timeframe: @timeframe
    )
    
    @comparison_data = comparison_response[:success] ? comparison_response[:data] : {}
  end
  
  def outliers
    @api_client = ApiClient.new
    
    # Parámetros para filtrar outliers
    @symbol = params[:symbol]
    @timeframe = params[:timeframe] || 'daily'
    @start_date = params[:start_date] || (Date.today - 30.days).to_s
    @end_date = params[:end_date] || Date.today.to_s
    
    # Obtener datos de outliers
    outliers_response = @api_client.get_outliers(
      symbol: @symbol,
      start_date: @start_date,
      end_date: @end_date,
      timeframe: @timeframe
    )
    
    @outliers = outliers_response[:success] ? outliers_response[:data] : []
  end
end
