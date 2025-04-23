class CreateReconciliationMetrics < ActiveRecord::Migration[7.1]
  def change
    create_table :reconciliation_metrics do |t|
      t.string :symbol
      t.string :timeframe
      t.integer :total_records
      t.integer :inconsistencies
      t.integer :execution_time_ms
      t.datetime :completed_at
      t.integer :status

      t.timestamps
    end
  end
end
