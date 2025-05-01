class DebugController < ApplicationController
  def index
    # No hacemos nada especial, solo renderizamos la vista
  end

  def test_js
    render layout: 'application'
  end

  def test_api
    # Simular respuesta de API para pruebas
    render json: {
      success: true,
      message: "API funcionando correctamente",
      timestamp: Time.now.iso8601,
      test_data: {
        number: rand(1..100),
        boolean: [true, false].sample,
        text: "Esto es un texto de prueba"
      }
    }
  end
end