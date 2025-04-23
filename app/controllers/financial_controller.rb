class FinancialController < ApplicationController
  def show
    @api_client = ApiClient.new
    
    # Obtener las 5 mejores puntuaciones financieras
    scores_response = @api_client.get_financial_scores(top_n: 5)
    @top_scores = scores_response[:success] ? scores_response[:data] : []
  end
  
  def scores
    @api_client = ApiClient.new
    
    # Parámetros para el número de activos a mostrar
    @limit = params[:limit].present? ? params[:limit].to_i : 10
    
    # Obtener puntuaciones financieras
    scores_response = @api_client.get_financial_scores(top_n: @limit)
    @scores = scores_response[:success] ? scores_response[:data] : []
  end
  
  def comparison
    @api_client = ApiClient.new
    
    # Parámetros para la comparación
    @symbols = params[:symbols].present? ? params[:symbols].split(',') : ['AAPL', 'MSFT', 'GOOG']
    
    # Obtener puntuaciones para cada símbolo
    @symbols_data = {}
    
    @symbols.each do |symbol|
      # En una implementación real, habría que hacer una llamada específica para cada símbolo
      # Por ahora, simulamos datos extrayendo del conjunto general
      all_scores_response = @api_client.get_financial_scores(top_n: 15)
      
      if all_scores_response[:success]
        symbol_data = all_scores_response[:data].find { |data| data['symbol'] == symbol }
        @symbols_data[symbol] = symbol_data if symbol_data
      end
    end
  end
end
