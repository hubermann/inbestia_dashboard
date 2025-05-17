module ApplicationHelper
  # Helper to include page-specific JavaScript bundles
  def javascript_bundle_tag(bundle_name)
    javascript_include_tag("#{bundle_name}", type: "module")
  end
  
  # Helper to get page title from path
  def page_title_from_path(path)
    case path
    when '/'
      'Dashboard'
    when '/asset_analysis'
      'Asset Analysis'
    when '/asset_comparison'
      'Asset Comparison'
    when '/historical_data'
      'Historical Data'
    when '/technical_indicators'
      'Technical Indicators'
    when '/system_monitoring'
      'System Monitoring'
    when '/configuration'
      'Configuration'
    else
      'inBestia Dashboard'
    end
  end
  
  # Helper to check if path is active
  def active_path?(path)
    current_path = request.path
    if path == '/'
      current_path == '/'
    else
      current_path.start_with?(path)
    end
  end
end