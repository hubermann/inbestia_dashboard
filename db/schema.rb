# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[7.1].define(version: 2025_04_23_175917) do
  create_schema "_timescaledb_cache"
  create_schema "_timescaledb_catalog"
  create_schema "_timescaledb_config"
  create_schema "_timescaledb_debug"
  create_schema "_timescaledb_functions"
  create_schema "_timescaledb_internal"
  create_schema "timescaledb_experimental"
  create_schema "timescaledb_information"

  # These are extensions that must be enabled in order to support this database
  enable_extension "plpgsql"
  enable_extension "timescaledb"

  create_table "provider_metrics", force: :cascade do |t|
    t.bigint "provider_id", null: false
    t.integer "request_count"
    t.float "success_rate"
    t.float "average_response_time"
    t.datetime "recorded_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["provider_id"], name: "index_provider_metrics_on_provider_id"
  end

  create_table "providers", force: :cascade do |t|
    t.string "name"
    t.integer "provider_type"
    t.integer "status"
    t.boolean "active"
    t.jsonb "configuration"
    t.integer "rate_limit_remaining"
    t.datetime "rate_limit_reset_at"
    t.integer "response_time_ms"
    t.datetime "last_checked_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "reconciliation_metrics", force: :cascade do |t|
    t.string "symbol"
    t.string "timeframe"
    t.integer "total_records"
    t.integer "inconsistencies"
    t.integer "execution_time_ms"
    t.datetime "completed_at"
    t.integer "status"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "system_metrics", force: :cascade do |t|
    t.float "cpu_usage"
    t.float "memory_usage"
    t.integer "database_connections"
    t.float "cache_hit_ratio"
    t.integer "active_requests"
    t.datetime "recorded_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  add_foreign_key "provider_metrics", "providers"
end
