require "test_helper"

class DataQualityControllerTest < ActionDispatch::IntegrationTest
  test "should get index" do
    get data_quality_index_url
    assert_response :success
  end

  test "should get comparison" do
    get data_quality_comparison_url
    assert_response :success
  end

  test "should get outliers" do
    get data_quality_outliers_url
    assert_response :success
  end
end
