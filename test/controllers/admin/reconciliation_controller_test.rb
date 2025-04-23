require "test_helper"

class Admin::ReconciliationControllerTest < ActionDispatch::IntegrationTest
  test "should get index" do
    get admin_reconciliation_index_url
    assert_response :success
  end

  test "should get edit" do
    get admin_reconciliation_edit_url
    assert_response :success
  end

  test "should get update" do
    get admin_reconciliation_update_url
    assert_response :success
  end
end
