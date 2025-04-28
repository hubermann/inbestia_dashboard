class ComparisonChartComponent < ViewComponent::Base
    def initialize(data:, title:, subtitle: nil, height: "h-80", legend: true)
      @data = data
      @title = title
      @subtitle = subtitle
      @height = height
      @legend = legend
    end
    
    def chart_options
      {
        colors: ["#3B82F6", "#10B981", "#EF4444", "#F59E0B", "#8B5CF6"],
        curve: true,
        points: false,
        library: {
          elements: {
            point: {
              radius: 0,
              hitRadius: 5,
              hoverRadius: 6
            },
            line: {
              tension: 0.3
            }
          },
          plugins: {
            legend: {
              display: @legend
            },
            tooltip: {
              mode: 'index',
              intersect: false
            }
          },
          scales: {
            y: {
              beginAtZero: false,
              grid: {
                color: "rgba(0,0,0,0.05)"
              }
            },
            x: {
              type: 'time',
              time: {
                unit: 'day',
                tooltipFormat: 'MMM dd, yyyy'
              },
              ticks: {
                autoSkip: true,
                maxTicksLimit: 12
              }
            }
          }
        }
      }
    end
  end