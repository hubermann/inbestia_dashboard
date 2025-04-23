class Provider < ApplicationRecord
    # Enum para los diferentes tipos de proveedores
    enum provider_type: {
      alpha_vantage: 0,
      yahoo_finance: 1,
      polygon: 2,
      mock: 3
    }
    
    # Enum para estados
    enum status: {
      online: 0,
      degraded: 1,
      offline: 2,
      unknown: 3
    }
    
    # Validaciones
    validates :name, presence: true
    validates :provider_type, presence: true
    validates :status, presence: true
    
    # Scope para proveedores activos
    scope :active, -> { where(active: true) }
    
    # Métodos de clase para obtener proveedores específicos
    def self.alpha_vantage
      find_by(provider_type: :alpha_vantage)
    end
    
    def self.yahoo_finance
      find_by(provider_type: :yahoo_finance)
    end
    
    def self.polygon
      find_by(provider_type: :polygon)
    end
    
    # Método para actualizar el status desde la API
    def update_status_from_api(api_status)
      update(
        status: determine_status(api_status),
        last_checked_at: Time.current,
        rate_limit_remaining: api_status['rate_limit_remaining'],
        rate_limit_reset_at: Time.zone.at(api_status['rate_limit_reset']),
        response_time_ms: api_status['response_time_ms']
      )
    end
    
    private
    
    def determine_status(api_status)
      # Lógica para determinar el estado basado en la respuesta de la API
      return :offline unless api_status['available']
      
      if api_status['rate_limit_remaining'].to_i < 100
        :degraded
      else
        :online
      end
    end
  end