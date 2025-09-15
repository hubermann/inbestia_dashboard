# frozen_string_literal: true

class QuickActionsComponent < ApplicationComponent
  def initialize(actions: default_actions)
    @actions = actions
  end

  private

  attr_reader :actions

  def default_actions
    [
      { path: '/asset_analysis', icon: '📊', title: 'Análisis de Activos' },
      { path: '/technical_indicators', icon: '📈', title: 'Indicadores Técnicos' },
      { path: '/system_monitoring', icon: '🖥️', title: 'Monitoreo' },
      { path: '/configuration', icon: '⚙️', title: 'Configuración' }
    ]
  end
end
