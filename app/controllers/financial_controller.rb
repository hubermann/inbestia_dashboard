class FinancialController < ApplicationController
  def show
    @api_client = ApiClient.new
    
    # Placeholder para obtener datos financieros
    # Implementación futura: obtener puntuaciones financieras desde la API
  end
  
  def scores
    @api_client = ApiClient.new
    
    # Placeholder para obtener puntuaciones detalladas
    # Implementación futura: obtener datos de puntuación desde la API
  end
  
  def comparison
    @api_client = ApiClient.new
    
    # Placeholder para comparación de activos
    # Implementación futura: obtener datos comparativos desde la API
  end
end
