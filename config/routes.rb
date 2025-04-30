Rails.application.routes.draw do
  # Root route to dashboard
  root "dashboard#index"
  
  # Health check route
  get "up" => "rails/health#show", as: :rails_health_check

  get "/debug/test_api", to: "debug#test_api"
  
  # Dashboard route
  get "/dashboard", to: "dashboard#index"
  
  # System health and monitoring
  resource :system, controller: 'system', only: [:show] do
    collection do
      get :health
      get :api_limits
      get :latency
    end
  end
  
  # Data quality analysis
  resource :data_quality, controller: 'data_quality', only: [:show] do
    collection do
      get :comparison
      get :outliers
    end
  end
  
  # Real-time monitoring
  resource :monitoring, controller: 'monitoring', only: [:show] do
    collection do
      get :realtime
    end
  end
  
  # Financial analysis
  resource :financial, controller: 'financial', only: [:show] do
    collection do
      get :scores
      get :comparison
    end
  end
  
  # Admin namespace
  namespace :admin do
    resources :sync, only: [:index, :create]
    resources :cache, only: [:index, :create, :destroy]
    resources :reconciliation, only: [:index, :edit, :update]
  end
  
  # Analytics
  resource :analytics, controller: 'analytics', only: [:show] do
    collection do
      get :provider_reliability
      get :historical_performance
      get :compare
    end
  end
  
  # Debug page
  get "/debug", to: "debug#index"

  # API Routes for React components
  namespace :api do
    namespace :v1 do
      get 'system_metrics', to: 'metrics#system_metrics'
      get 'provider_status', to: 'metrics#provider_status'
    end
  end
end