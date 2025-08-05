Rails.application.routes.draw do
  # Authentication routes
  get '/login', to: 'sessions#new', as: :login
  post '/login', to: 'sessions#create'
  delete '/logout', to: 'sessions#destroy', as: :logout
  
  # Root route to dashboard
  root "dashboard#index"
  
  # Health check route
  get "up" => "rails/health#show", as: :rails_health_check
  
  # Main routes with SEO-friendly URLs
  get "/asset_analysis", to: "asset_analysis#index"
  get "/asset_analysis/debug", to: "asset_analysis#debug_info"
  get "/asset_analysis/:id", to: "asset_analysis#show"
  get "/asset_comparison", to: "financial#comparison"
  get "/historical_data", to: "historical#index"
  get "/technical_indicators", to: "technical_indicators#index"
  get "/system_monitoring", to: "monitoring#index"
  get "/configuration", to: "admin/dashboard#index"
  
  # Legacy dashboard route for backward compatibility
  get "/dashboard", to: "dashboard#index"
  
  # System health and monitoring
  resource :system, controller: 'system', only: [:show] do
    collection do
      get :health
      get :api_limits
      get :latency
      get :api_health
      get :api_info
    end
  end
  
  # API proxy routes for frontend components
  get "/health", to: "system#api_health"
  get "/api/v1/info", to: "system#api_info"
  
  # Data quality analysis
  resource :data_quality, controller: 'data_quality', only: [:show] do
    collection do
      get :comparison
      get :outliers
    end
  end
  
  # Real-time monitoring
  resource :monitoring, controller: 'monitoring', only: [:index] do
    collection do
      get :realtime
      get :alerts
      get :performance
    end
  end
  
  # Financial analysis
  resource :financial, controller: 'financial', only: [:show] do
    collection do
      get :scores
      get :comparison
      post :compare_assets
    end
  end
  
  # Asset Analysis routes
  resources :analysis, only: [:index, :show]
  
  # Asset Analysis API endpoint
  post '/api/v1/asset_analysis/analyze', to: 'asset_analysis#analyze'
  
  # Technical Indicators API endpoint
  post '/api/v1/technical_indicators/calculate', to: 'technical_indicators#calculate'
  
  # Admin namespace
  namespace :admin do
    resources :sync, only: [:index, :create]
    resources :cache, only: [:index, :create, :destroy]
    resources :reconciliation, only: [:index, :edit, :update]
    
    # Admin dashboard
    get '/', to: 'dashboard#index'
    post '/settings', to: 'dashboard#update_settings'
  end
  
  # Analytics
  resource :analytics, controller: 'analytics', only: [:show] do
    collection do
      get :provider_reliability
      get :historical_performance
      get :compare
    end
  end

  # API Routes for React components
  namespace :api do
    namespace :v1 do
      # Debug endpoints
      get 'debug/connectivity', to: 'debug#test_connectivity'
      get 'debug/fallback', to: 'debug#force_fallback'
      
      get 'system_metrics', to: 'metrics#system_metrics'
      get 'provider_status', to: 'metrics#provider_status'
      get 'metrics/system', to: 'metrics#system'
      get 'providers/status', to: 'metrics#providers'
      get 'metrics/data_quality', to: 'metrics#data_quality'
      get 'metrics/reconciliation', to: 'metrics#reconciliation'
      post 'indicators', to: 'indicators#calculate'
      post 'historical', to: 'historical#fetch'
      get 'technical_indicators', to: 'technical_indicators#index'
      get 'info', to: 'info#index'
      
      # Timeframes configuration endpoints
      get 'timeframes/config', to: 'timeframes#config'
      get 'timeframes/available', to: 'timeframes#available'
      get 'timeframes/validate', to: 'timeframes#validate'
    end
  end
  
  # Historical data API endpoint
  post '/api/v1/historical_data/fetch', to: 'historical#fetch'
  
  # Debug routes
  get "/debug", to: "debug#index"
  get "/debug/config", to: "debug#config_debug"
  get "/debug/asset_analysis", to: "debug#asset_analysis_debug"
  get "/debug/test_indicators", to: "debug#test_indicators_endpoint"
  get "/debug/test_frontend", to: "debug#test_frontend_load"
  get "/debug/test_js", to: "debug#test_js"
  get "/debug/test_api", to: "debug#test_api"
  get "/debug/test_analyze", to: "debug#test_analyze"
  get "/debug/test_indicators", to: "debug#test_indicators"
  get "/debug/test_connectivity", to: "debug#test_connectivity"
  get "/debug/test_timeframes_sync", to: "debug#test_timeframes_sync"
end