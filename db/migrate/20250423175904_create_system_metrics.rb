class CreateSystemMetrics < ActiveRecord::Migration[7.1]
  def change
    create_table :system_metrics do |t|
      t.float :cpu_usage
      t.float :memory_usage
      t.integer :database_connections
      t.float :cache_hit_ratio
      t.integer :active_requests
      t.datetime :recorded_at

      t.timestamps
    end
  end
end
