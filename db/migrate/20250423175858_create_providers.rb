class CreateProviders < ActiveRecord::Migration[7.1]
  def change
    create_table :providers do |t|
      t.string :name
      t.integer :provider_type
      t.integer :status
      t.boolean :active
      t.jsonb :configuration
      t.integer :rate_limit_remaining
      t.datetime :rate_limit_reset_at
      t.integer :response_time_ms
      t.datetime :last_checked_at

      t.timestamps
    end
  end
end
