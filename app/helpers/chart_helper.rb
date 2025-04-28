module ChartHelper
    def standard_chart_options(type:, colors: nil)
      options = {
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
              display: type != :single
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
      
      options[:colors] = colors if colors.present?
      options
    end
  end