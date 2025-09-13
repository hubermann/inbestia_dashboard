module FormatHelper
    def format_percentage(value, precision: 2, show_plus: false)
      return "N/A" if value.nil?
      
      formatted = number_with_precision(value, precision: precision)
      if value > 0 && show_plus
        "+#{formatted}%"
      else
        "#{formatted}%"
      end
    end
    
    def format_currency(value, precision: 2)
      return "N/A" if value.nil?
      
      "$#{number_with_precision(value, precision: precision)}"
    end
    
    def status_color_class(status)
      case status
      when :success, :online, true
        "bg-green-100 text-green-800"
      when :warning
        "bg-yellow-100 text-yellow-800"
      when :error, :offline, false
        "bg-red-100 text-red-800"
      else
        "bg-gray-100 text-gray-800"
      end
    end

    def digito_mas_repetido(numero_string)
      return { digito: 0, veces: 0 } if numero_string.nil? || numero_string.empty?
      
      # Contar la frecuencia de cada dígito
      digitos = numero_string.chars.map(&:to_i)
      frecuencia = digitos.tally
      
      # Encontrar la frecuencia máxima
      max_frecuencia = frecuencia.values.max
      
      # Obtener todos los dígitos con la frecuencia máxima
      digitos_max_frecuencia = frecuencia.select { |_, count| count == max_frecuencia }.keys
      
      # Devolver el mayor dígito entre los que tienen la frecuencia máxima
      digito_ganador = digitos_max_frecuencia.max
      
      { digito: digito_ganador, veces: max_frecuencia }
    end
  end