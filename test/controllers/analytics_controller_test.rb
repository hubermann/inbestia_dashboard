require "test_helper"

class AnalyticsControllerTest < ActionDispatch::IntegrationTest
  test "should get index" do
    get analytics_index_url
    assert_response :success
  end

  test "should get provider_reliability" do
    get analytics_provider_reliability_url
    assert_response :success
  end

  test "should get historical_performance" do
    get analytics_historical_performance_url
    assert_response :success
  end
end
