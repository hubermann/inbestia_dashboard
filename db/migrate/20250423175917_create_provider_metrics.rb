class CreateProviderMetrics < ActiveRecord::Migration[7.1]
  def change
    create_table :provider_metrics do |t|
      t.references :provider, null: false, foreign_key: true
      t.integer :request_count
      t.float :success_rate
      t.float :average_response_time
      t.datetime :recorded_at

      t.timestamps
    end
  end
end
