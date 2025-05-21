class MockDataService
    class << self
      def provider_status
        {
          success: true,
          data: [
            {
              'name' => 'Alpha Vantage',
              'type_code' => 'AlphaVantage',
              'available' => true,
              'active' => true,
              'rate_limit_remaining' => rand(400..500),
              'rate_limit_reset' => (Time.now + 1.hour).to_i,
              'response_time_ms' => rand(300..400)
            },
            {
              'name' => 'Yahoo Finance',
              'type_code' => 'YahooFinance',
              'available' => true,
              'active' => true,
              'rate_limit_remaining' => rand(80..100),
              'rate_limit_reset' => (Time.now + 1.hour).to_i,
              'response_time_ms' => rand(250..350)
            },
            {
              'name' => 'Polygon.io',
              'type_code' => 'Polygon',
              'available' => [true, false].sample,
              'active' => true,
              'rate_limit_remaining' => rand(0..100),
              'rate_limit_reset' => (Time.now + 2.hours).to_i,
              'response_time_ms' => rand(400..600)
            },
            {
              'name' => 'finnhub',
              'type_code' => 'Finnhub',
              'available' => true,
              'active' => true,
              'rate_limit_remaining' => rand(300..400),
              'rate_limit_reset' => (Time.now + 1.5.hours).to_i,
              'response_time_ms' => rand(300..500)
            },
            {
              'name' => 'fmp',
              'type_code' => 'FMP',
              'available' => true,
              'active' => true,
              'rate_limit_remaining' => rand(200..300),
              'rate_limit_reset' => (Time.now + 1.5.hours).to_i,
              'response_time_ms' => rand(400..700)
            }
          ]
        }
      end
      
      def system_metrics
        {
          success: true,
          data: {
            'cpu_usage' => rand(5..40) / 100.0,
            'memory_usage' => rand(10..60) / 100.0,
            'database_connections' => rand(1..20),
            'cache_hit_ratio' => rand(60..95) / 100.0,
            'active_requests' => rand(0..15)
          }
        }
      end
      
      def reconciliation_metrics
        {
          success: true,
          data: [
            {
              'symbol' => 'AAPL',
              'timeframe' => 'daily',
              'total_records' => rand(100..1000),
              'inconsistencies' => rand(5..20),
              'completed_at' => (Time.now - rand(1..60).minutes).iso8601
            },
            {
              'symbol' => 'MSFT',
              'timeframe' => 'daily',
              'total_records' => rand(100..1000),
              'inconsistencies' => rand(5..20),
              'completed_at' => (Time.now - rand(1..60).minutes).iso8601
            },
            {
              'symbol' => 'GOOG',
              'timeframe' => 'daily',
              'total_records' => rand(100..1000),
              'inconsistencies' => rand(5..20),
              'completed_at' => (Time.now - rand(1..60).minutes).iso8601
            },
            {
              'symbol' => 'AMZN',
              'timeframe' => 'daily',
              'total_records' => rand(100..1000),
              'inconsistencies' => rand(5..20),
              'completed_at' => (Time.now - rand(1..60).minutes).iso8601
            },
            {
              'symbol' => 'TSLA',
              'timeframe' => 'daily',
              'total_records' => rand(100..1000),
              'inconsistencies' => rand(5..20),
              'completed_at' => (Time.now - rand(1..60).minutes).iso8601
            }
          ]
        }
      end
      
      def data_quality_metrics
        {
          success: true,
          data: {
            'providers' => [
              {
                'name' => 'Alpha Vantage',
                'type' => 'alpha_vantage',
                'metrics' => {
                  'completeness' => rand(80..98) / 100.0,
                  'consistency' => rand(85..98) / 100.0,
                  'accuracy' => rand(90..99) / 100.0,
                  'timeliness' => rand(70..95) / 100.0
                }
              },
              {
                'name' => 'Yahoo Finance',
                'type' => 'yahoo_finance',
                'metrics' => {
                  'completeness' => rand(80..98) / 100.0,
                  'consistency' => rand(85..98) / 100.0,
                  'accuracy' => rand(90..99) / 100.0,
                  'timeliness' => rand(70..95) / 100.0
                }
              },
              {
                'name' => 'Polygon.io',
                'type' => 'polygon',
                'metrics' => {
                  'completeness' => rand(80..98) / 100.0,
                  'consistency' => rand(85..98) / 100.0,
                  'accuracy' => rand(90..99) / 100.0,
                  'timeliness' => rand(70..95) / 100.0
                }
              }
            ]
          }
        }
      end
      
      def financial_scores(limit = 10)
        symbols = ['AAPL', 'MSFT', 'GOOG', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX', 'PYPL', 'ADBE']
        
        {
          success: true,
          data: symbols.first(limit).map do |symbol|
            {
              'symbol' => symbol,
              'name' => case symbol
                        when 'AAPL' then 'Apple Inc.'
                        when 'MSFT' then 'Microsoft Corporation'
                        when 'GOOG' then 'Alphabet Inc.'
                        when 'AMZN' then 'Amazon.com Inc.'
                        when 'TSLA' then 'Tesla, Inc.'
                        when 'META' then 'Meta Platforms, Inc.'
                        when 'NVDA' then 'NVIDIA Corporation'
                        when 'NFLX' then 'Netflix, Inc.'
                        when 'PYPL' then 'PayPal Holdings, Inc.'
                        when 'ADBE' then 'Adobe Inc.'
                        end,
              'total_score' => rand(30..95) / 10.0,
              'price' => case symbol
                        when 'AAPL' then rand(170..180)
                        when 'MSFT' then rand(340..360)
                        when 'GOOG' then rand(130..150)
                        when 'AMZN' then rand(120..140)
                        when 'TSLA' then rand(210..230)
                        when 'META' then rand(450..470)
                        when 'NVDA' then rand(800..900)
                        when 'NFLX' then rand(580..620)
                        when 'PYPL' then rand(60..70)
                        when 'ADBE' then rand(480..520)
                        end,
              'change_percent' => rand(-5.0..5.0).round(2),
              'volume' => rand(1000000..10000000)
            }
          end
        }
      end
      
      def technical_indicators(symbol)
        {
          success: true,
          data: {
            'rsi' => Array.new(30) { rand(30..70) },
            'ema' => generate_price_series(30, 100),
            'sma' => generate_price_series(30, 100),
            'macd' => {
              'macd_line' => Array.new(30) { rand(-5..5) },
              'signal_line' => Array.new(30) { rand(-4..4) },
              'histogram' => Array.new(30) { rand(-3..3) }
            },
            'bollinger' => {
              'upper' => generate_price_series(30, 120),
              'middle' => generate_price_series(30, 100),
              'lower' => generate_price_series(30, 80)
            }
          }
        }
      end
      
      private
      
      def generate_price_series(length, base_price)
        series = []
        current = base_price
        
        length.times do
          current += rand(-3.0..3.0)
          series << current.round(2)
        end
        
        series
      end
    end
  end