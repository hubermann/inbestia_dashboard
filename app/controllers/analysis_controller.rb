class AnalysisController < ApplicationController
  # Usar el layout principal de la aplicación
  layout 'application'
  
  def index
    # Configurar variables para la vista
    @page_title = "Análisis de Activos - inBestia Dashboard"
    # Esta acción renderiza la vista que montará el componente React
  end

  def show
    # Para el análisis de un símbolo específico
    @symbol = params[:id]
    render :index
  end
end