require "test_helper"

class SystemControllerTest < ActionDispatch::IntegrationTest
  test "should get index" do
    get system_index_url
    assert_response :success
  end

  test "should get health" do
    get system_health_url
    assert_response :success
  end

  test "should get api_limits" do
    get system_api_limits_url
    assert_response :success
  end

  test "should get latency" do
    get system_latency_url
    assert_response :success
  end
end
