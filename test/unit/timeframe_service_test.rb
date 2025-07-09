require 'test_helper'

class TimeframeServiceUnitTest < ActiveSupport::TestCase
  def setup
    @service = TimeframeService.instance
  end

  test "should get timeframe config" do
    config = @service.get_timeframe_config('1h')
    assert_equal 'hour1', config[:api_value]
    assert_equal '1 Hour', config[:label]
    assert_equal 'medium', config[:category]
    assert_equal 2.5, config[:weight]
  end

  test "should map timeframe to api format" do
    assert_equal 'minute1', @service.map_to_api('1m')
    assert_equal 'hour1', @service.map_to_api('1h')
    assert_equal 'daily', @service.map_to_api('1d')
    assert_equal 'weekly', @service.map_to_api('1w')
    assert_equal 'monthly', @service.map_to_api('1M')
  end

  test "should map api timeframe to frontend format" do
    assert_equal '1m', @service.map_from_api('minute1')
    assert_equal '1h', @service.map_from_api('hour1')
    assert_equal '1d', @service.map_from_api('daily')
    assert_equal '1w', @service.map_from_api('weekly')
    assert_equal '1M', @service.map_from_api('monthly')
  end

  test "should validate timeframes" do
    assert @service.valid_timeframe?('1m')
    assert @service.valid_timeframe?('1h')
    assert @service.valid_timeframe?('1d')
    assert_not @service.valid_timeframe?('invalid')
    assert_not @service.valid_timeframe?('2h')
  end

  test "should get available timeframes" do
    timeframes = @service.available_timeframes
    assert_includes timeframes, '1m'
    assert_includes timeframes, '1h'
    assert_includes timeframes, '1d'
    assert_includes timeframes, '1w'
    assert_includes timeframes, '1M'
  end

  test "should get timeframes by category" do
    short_timeframes = @service.timeframes_by_category('short')
    assert_includes short_timeframes, '1m'
    assert_includes short_timeframes, '5m'
    assert_includes short_timeframes, '15m'
    assert_includes short_timeframes, '30m'
    
    medium_timeframes = @service.timeframes_by_category('medium')
    assert_includes medium_timeframes, '1h'
    assert_includes medium_timeframes, '4h'
    
    long_timeframes = @service.timeframes_by_category('long')
    assert_includes long_timeframes, '1d'
    assert_includes long_timeframes, '1w'
    assert_includes long_timeframes, '1M'
  end

  test "should get multi temporal sets" do
    complete_set = @service.get_multi_temporal_set('complete')
    assert_includes complete_set, '1M'
    assert_includes complete_set, '1w'
    assert_includes complete_set, '1d'
    assert_includes complete_set, '4h'
    assert_includes complete_set, '1h'
    assert_includes complete_set, '15m'
    assert_includes complete_set, '5m'
    
    swing_set = @service.get_multi_temporal_set('swing')
    assert_includes swing_set, '1d'
    assert_includes swing_set, '4h'
    assert_includes swing_set, '1h'
    assert_includes swing_set, '15m'
  end

  test "should get timeframes for UI" do
    ui_timeframes = @service.timeframes_for_ui
    assert ui_timeframes.is_a?(Array)
    assert ui_timeframes.all? { |tf| tf.key?(:value) && tf.key?(:label) && tf.key?(:category) && tf.key?(:weight) }
    
    # Should be sorted by weight (descending)
    weights = ui_timeframes.map { |tf| tf[:weight] }
    assert_equal weights.sort.reverse, weights
  end

  test "should get grouped timeframes for UI" do
    grouped = @service.timeframes_grouped_for_ui
    assert grouped.key?('short')
    assert grouped.key?('medium')
    assert grouped.key?('long')
    
    assert grouped['short'][:timeframes].all? { |tf| tf[:category] == 'short' }
    assert grouped['medium'][:timeframes].all? { |tf| tf[:category] == 'medium' }
    assert grouped['long'][:timeframes].all? { |tf| tf[:category] == 'long' }
  end

  test "should generate cache keys" do
    cache_key = @service.cache_key('AAPL', '1h', prefix: 'data')
    assert_equal 'data:AAPL:hour1', cache_key
    
    cache_key = @service.cache_key('MSFT', '1d', prefix: 'indicators')
    assert_equal 'indicators:MSFT:daily', cache_key
  end

  test "should get recommended timeframes" do
    scalping = @service.recommended_timeframes('scalping')
    assert_equal ['1m', '5m'], scalping
    
    day_trading = @service.recommended_timeframes('day_trading')
    assert_equal ['5m', '15m', '1h'], day_trading
    
    swing_trading = @service.recommended_timeframes('swing_trading')
    assert_equal ['1h', '4h', '1d'], swing_trading
    
    position_trading = @service.recommended_timeframes('position_trading')
    assert_equal ['1d', '1w', '1M'], position_trading
  end

  test "should calculate total weight" do
    weight = @service.calculate_total_weight(['1h', '1d', '1w'])
    expected = @service.get_timeframe_config('1h')[:weight] + 
               @service.get_timeframe_config('1d')[:weight] + 
               @service.get_timeframe_config('1w')[:weight]
    assert_equal expected, weight
  end

  test "should get default timeframe" do
    assert_equal '1h', @service.default_timeframe
  end

  test "should handle invalid timeframes gracefully" do
    config = @service.get_timeframe_config('invalid')
    assert_equal @service.get_timeframe_config('1h'), config
    
    api_value = @service.map_to_api('invalid')
    assert_equal 'hour1', api_value
  end
end 