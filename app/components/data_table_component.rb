class DataTableComponent < ViewComponent::Base
    def initialize(columns:, data:, empty_message: "No data available", 
                  per_page: 10, current_page: 1, total_pages: nil,
                  row_class: nil, striped: true)
      @columns = columns
      @data = data
      @empty_message = empty_message
      @per_page = per_page
      @current_page = current_page
      @total_pages = total_pages || calculate_total_pages
      @row_class = row_class
      @striped = striped
    end
    
    def paginated_data
      return [] if @data.empty?
      
      start_index = (@current_page - 1) * @per_page
      end_index = start_index + @per_page - 1
      
      @data[start_index..end_index] || []
    end
    
    private
    
    def calculate_total_pages
      return 1 if @data.empty?
      
      (@data.size.to_f / @per_page).ceil
    end
  end