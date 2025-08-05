# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).

puts "🌱 Seeding database for inBestia Dashboard..."

# Create sample providers if they don't exist
providers_data = [
  { name: 'Alpha Vantage', created_at: Time.current, updated_at: Time.current },
  { name: 'Yahoo Finance', created_at: Time.current, updated_at: Time.current },
  { name: 'Finnhub', created_at: Time.current, updated_at: Time.current }
]

providers_data.each do |provider_data|
  begin
    next if Provider.exists?(name: provider_data[:name])
    
    provider = Provider.create!(provider_data)
    puts "✅ Created provider: #{provider.name}"
  rescue => e
    puts "⚠️  Skipping provider creation: #{e.message}"
  end
end

# Create sample system metrics
begin
  unless SystemMetric.exists?
    SystemMetric.create!(
      metric_name: 'api_response_time',
      value: 150.0,
      timestamp: Time.current
    )
    puts "✅ Created sample system metrics"
  end
rescue => e
  puts "⚠️  Skipping metrics creation: #{e.message}"
end

puts "🎉 Database seeding completed!"
