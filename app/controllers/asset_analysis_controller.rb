class AssetAnalysisController < ApplicationController
  # API endpoint para ser llamado desde React
  def analyze
    @api_client = ApiClient.new
    
    # Obtener los parámetros
    symbol = params[:symbol].upcase
    timeframe = params[:timeframe] || 'daily'
    include_fundamental = params[:include_fundamental] == 'true'
    
    # Realizar el análisis
    analysis_response = @api_client.analyze_asset(
      symbol,
      timeframe: timeframe,
      include_fundamental: include_fundamental
    )
    
    if analysis_response[:success]
      # Obtener datos históricos para el gráfico
      historical_response = @api_client.get_historical_data(
        symbol,
        timeframe: timeframe,
        limit: 90
      )
      
      historical_data = historical_response[:success] ? historical_response[:data] : nil
      
      # Devolver JSON con análisis y datos históricos
      render json: {
        success: true,
        analysis: analysis_response[:data],
        historical: historical_data
      }
    else
      render json: { success: false, error: analysis_response[:error] }
    end
  end
end