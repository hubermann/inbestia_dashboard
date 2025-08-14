Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Defines the root path route ("/")
  root "dashboard#index"

  # Dashboard routes
  get 'dashboard', to: 'dashboard#index'
  
  # Asset analysis routes
  get 'asset_analysis', to: 'asset_analysis#index'
  post 'asset_analysis/analyze', to: 'asset_analysis#analyze'
  get 'asset_analysis/debug_info', to: 'asset_analysis#debug_info'
  
  # System monitoring routes
  get 'system_monitoring', to: 'monitoring#index'
  
  # Technical indicators routes
  get 'technical_indicators', to: 'technical_indicators#index'
  
  # Historical data routes
  get 'historical_data', to: 'historical#index'
  
  # Asset comparison routes
  get 'asset_comparison', to: 'analytics#index'
  
  # Configuration routes
  get 'configuration', to: 'system#index'
  
  # ML Configuration routes
  get 'ml-configuration', to: 'ml_configuration#index'
  
  # API routes
  namespace :api do
    get 'health', to: 'health#index'
    get 'status', to: 'status#index'
    
    namespace :v1 do
      # ML Configuration weights API
      namespace :ml_config do
        resources :weights, param: :symbol, only: [:show, :update] do
          member do
            post :optimize
            get :performance
          end
          collection do
            get :health
            get :batch
          end
        end
      end
    end
  end
end 