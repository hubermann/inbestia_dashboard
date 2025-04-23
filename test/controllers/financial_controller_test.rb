require "test_helper"

class FinancialControllerTest < ActionDispatch::IntegrationTest
  test "should get index" do
    get financial_index_url
    assert_response :success
  end

  test "should get scores" do
    get financial_scores_url
    assert_response :success
  end

  test "should get comparison" do
    get financial_comparison_url
    assert_response :success
  end
end
