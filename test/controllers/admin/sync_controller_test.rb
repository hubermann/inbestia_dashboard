require "test_helper"

class Admin::SyncControllerTest < ActionDispatch::IntegrationTest
  test "should get index" do
    get admin_sync_index_url
    assert_response :success
  end

  test "should get create" do
    get admin_sync_create_url
    assert_response :success
  end
end
