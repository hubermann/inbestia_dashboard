# frozen_string_literal: true

class ProviderStatusComponent < ApplicationComponent
  def initialize(providers:)
    @providers = providers || []
  end

  private

  attr_reader :providers

  def status_style(available)
    if available
      {
        border_color: '#52c41a',
        bg_color: '#f6ffed',
        text_color: '#52c41a',
        status_text: '✓ Operativo'
      }
    else
      {
        border_color: '#ff4d4f',
        bg_color: '#fff2f0', 
        text_color: '#ff4d4f',
        status_text: '⚠ Desconectado'
      }
    end
  end
end
