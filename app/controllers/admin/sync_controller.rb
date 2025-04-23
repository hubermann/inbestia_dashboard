module Admin
  class SyncController < ApplicationController
    def index
      @api_client = ApiClient.new
      
      # Placeholder para obtener historial de sincronizaciones
      # Implementación futura: obtener datos de sincronización desde la API
    end
    
    def create
      @api_client = ApiClient.new
      
      # Placeholder para iniciar una sincronización
      # Implementación futura: solicitar una sincronización a través de la API
      
      redirect_to admin_sync_index_path, notice: "Synchronization job started successfully"
    end
  end
end
