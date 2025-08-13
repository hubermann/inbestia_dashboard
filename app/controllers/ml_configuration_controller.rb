class MlConfigurationController < ApplicationController
  def index
    @page_title = "ML Configuration"
    render "ml_configuration/index"
  end
end