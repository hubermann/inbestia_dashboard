class DataQualityController < ApplicationController
  def show
    @api_client = ApiClient.new
    
    # Placeholder para obtener datos de calidad
    # Implementación futura: obtener métricas de calidad desde la API
  end
  
  def comparison
    @api_client = ApiClient.new
    
    # Placeholder para obtener datos de comparación entre proveedores
    # Implementación futura: obtener datos comparativos desde la API
  end
  
  def outliers
    @api_client = ApiClient.new
    
    # Placeholder para obtener datos de outliers
    # Implementación futura: obtener datos de outliers desde la API
  end
end
