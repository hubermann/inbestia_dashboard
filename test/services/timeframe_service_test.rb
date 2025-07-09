# frozen_string_literal: true

require 'test_helper'

class TimeframeServiceTest < ActiveSupport::TestCase
  test "config returns complete timeframe configuration" do
    config = TimeframeService.config

    assert_not_nil config
    assert_includes config.keys, :timeframes
    assert_includes config.keys, :categories
    assert_includes config.keys, :multi_temporal_sets
    assert_includes config.keys, :default_timeframe
    assert_includes config.keys, :cache_config

    # Verify timeframes structure
    timeframes = config[:timeframes]
    assert timeframes.is_a?(Array)
    assert timeframes.length > 0

    # Check first timeframe has required fields
    first_tf = timeframes.first
    assert_includes first_tf.keys, :value
    assert_includes first_tf.keys, :label
    assert_includes first_tf.keys, :category
    assert_includes first_tf.keys, :weight
  end

  test "validates timeframes correctly" do
    assert TimeframeService.valid_timeframe?('1h')
    assert TimeframeService.valid_timeframe?('1d')
    assert TimeframeService.valid_timeframe?('5m')
    
    refute TimeframeService.valid_timeframe?('invalid')
    refute TimeframeService.valid_timeframe?('')
    refute TimeframeService.valid_timeframe?(nil)
  end

  test "normalizes invalid timeframes to default" do
    assert_equal '1h', TimeframeService.normalize_timeframe('invalid')
    assert_equal '1d', TimeframeService.normalize_timeframe('invalid', default: '1d')
    assert_equal '5m', TimeframeService.normalize_timeframe('5m') # Valid should remain unchanged
  end

  test "returns correct timeframe configuration" do
    config = TimeframeService.timeframe_config('1h')
    
    assert_not_nil config
    assert_equal '1h', config[:value]
    assert_equal '1 Hour', config[:label]
    assert_equal 'medium_term', config[:category]
    assert_equal 0.5, config[:weight]
    assert_equal 3600, config[:duration_seconds]
  end

  test "returns nil for invalid timeframe config" do
    assert_nil TimeframeService.timeframe_config('invalid')
  end

  test "returns all timeframes" do
    timeframes = TimeframeService.all_timeframes
    
    assert timeframes.is_a?(Array)
    assert_includes timeframes, '1m'
    assert_includes timeframes, '1h'
    assert_includes timeframes, '1d'
    assert_includes timeframes, '1w'
    assert_includes timeframes, '1M'
  end

  test "returns timeframes by category" do
    short_term = TimeframeService.timeframes_by_category('short_term')
    medium_term = TimeframeService.timeframes_by_category('medium_term')
    long_term = TimeframeService.timeframes_by_category('long_term')
    
    assert_includes short_term, '1m'
    assert_includes short_term, '5m'
    assert_includes short_term, '15m'
    
    assert_includes medium_term, '30m'
    assert_includes medium_term, '1h'
    assert_includes medium_term, '4h'
    
    assert_includes long_term, '1d'
    assert_includes long_term, '1w'
    assert_includes long_term, '1M'
  end

  test "returns correct API format" do
    assert_equal 'hour1', TimeframeService.api_format('1h')
    assert_equal 'daily', TimeframeService.api_format('1d')
    assert_equal 'minute5', TimeframeService.api_format('5m')
    assert_equal 'invalid', TimeframeService.api_format('invalid') # Fallback
  end

  test "returns correct weights" do
    assert_equal 0.1, TimeframeService.weight('1m')
    assert_equal 0.5, TimeframeService.weight('1h')
    assert_equal 1.0, TimeframeService.weight('1d')
    assert_equal 2.0, TimeframeService.weight('1M')
    assert_equal 1.0, TimeframeService.weight('invalid') # Default fallback
  end

  test "generates correct cache keys" do
    key = TimeframeService.cache_key('AAPL', '1h')
    assert_equal 'data:AAPL:hour1', key
    
    # Test with invalid timeframe (should normalize to default)
    key_invalid = TimeframeService.cache_key('AAPL', 'invalid')
    assert_equal 'data:AAPL:hour1', key_invalid
  end

  test "returns options for select" do
    options = TimeframeService.options_for_select
    
    assert options.is_a?(Array)
    assert options.length > 0
    
    # Check structure of first option
    first_option = options.first
    assert first_option.is_a?(Array)
    assert_equal 2, first_option.length
    assert first_option[0].is_a?(String) # Label
    assert first_option[1].is_a?(String) # Value
  end

  test "returns grouped options for select" do
    grouped_options = TimeframeService.grouped_options_for_select
    
    assert grouped_options.is_a?(Hash)
    assert grouped_options.keys.length > 0
    
    # Check that categories exist
    category_names = grouped_options.keys
    assert_includes category_names, 'Short-term analysis'
    assert_includes category_names, 'Medium-term trends'
    assert_includes category_names, 'Long-term analysis'
  end

  test "weights are consistent with Rust API" do
    # Verify weights are in the 0.1 - 2.0 range as per Rust implementation
    TimeframeService.all_timeframes.each do |tf|
      weight = TimeframeService.weight(tf)
      assert weight >= 0.1, "Weight for #{tf} should be >= 0.1, got #{weight}"
      assert weight <= 2.0, "Weight for #{tf} should be <= 2.0, got #{weight}"
    end
  end

  test "categories are properly defined" do
    config = TimeframeService.config
    categories = config[:categories]
    
    # Check all expected categories exist
    assert_includes categories.keys, 'short_term'
    assert_includes categories.keys, 'medium_term'
    assert_includes categories.keys, 'long_term'
    
    # Check each category has required fields
    categories.each do |key, category|
      assert_includes category.keys, :name
      assert_includes category.keys, :description
      assert_includes category.keys, :timeframes
      assert category[:timeframes].is_a?(Array)
    end
  end

  test "multi temporal sets are properly defined" do
    config = TimeframeService.config
    sets = config[:multi_temporal_sets]
    
    # Check expected sets exist
    assert_includes sets.keys, :comprehensive
    assert_includes sets.keys, :standard
    assert_includes sets.keys, :minimal
    assert_includes sets.keys, :trading
    assert_includes sets.keys, :investment
    
    # Verify all timeframes in sets are valid
    sets.each do |set_name, timeframes|
      timeframes.each do |tf|
        assert TimeframeService.valid_timeframe?(tf), "Invalid timeframe '#{tf}' in set '#{set_name}'"
      end
    end
  end
end
