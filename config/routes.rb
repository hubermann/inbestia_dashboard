Rails.application.routes.draw do
  # Root route to dashboard
  root "dashboard#index"
  
  # Health check route
  get "up" => "rails/health#show", as: :rails_health_check
  
  # Dashboard route
  get "/dashboard", to: "dashboard#index"
  
  # Technical indicators
  get "/technical_indicators", to: "technical_indicators#index"
  
  # Debug routes
  get "/debug", to: "debug#index"
  get "/debug/test_js", to: "debug#test_js"
  get "/debug/test_api", to: "debug#test_api"
  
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
  
  # Rutas para Análisis de Activos
  resources :analysis, only: [:index, :show]
  
  # Asset Analysis - Solo endpoint API
  post '/api/v1/asset_analysis/analyze', to: 'asset_analysis#analyze'
  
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

  # API Routes for React components
  namespace :api do
    namespace :v1 do
      get 'system_metrics', to: 'metrics#system_metrics'
      get 'provider_status', to: 'metrics#provider_status'
      get 'metrics/system', to: 'metrics#system'
      get 'providers/status', to: 'metrics#providers'
      get 'metrics/data_quality', to: 'metrics#data_quality'
      get 'metrics/reconciliation', to: 'metrics#reconciliation'
      post 'indicators', to: 'indicators#calculate'
      post 'historical', to: 'historical#fetch'
      get 'technical_indicators', to: 'technical_indicators#index'
    end
  end
  
  # Catch-all route for client-side routing
  get '*path', to: 'dashboard#index', constraints: ->(request) {
    !request.xhr? && request.format.html?
  }
end