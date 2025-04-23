require "test_helper"

class Admin::CacheControllerTest < ActionDispatch::IntegrationTest
  test "should get index" do
    get admin_cache_index_url
    assert_response :success
  end

  test "should get create" do
    get admin_cache_create_url
    assert_response :success
  end

  test "should get destroy" do
    get admin_cache_destroy_url
    assert_response :success
  end
end
