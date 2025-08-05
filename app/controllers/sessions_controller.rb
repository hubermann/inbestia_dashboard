class SessionsController < ApplicationController
  skip_before_action :require_login, only: [:new, :create]
  
  def new
    # Si ya está logueado, redirigir al dashboard
    redirect_to root_path if session[:user_id]
  end
  
  def create
    username = params[:username]
    password = params[:password]
    
    # Credenciales hardcodeadas (solo para desarrollo)
    if username == 'admin' && password == 'inbestia2025'
      session[:user_id] = 'admin'
      session[:username] = username
      redirect_to root_path, notice: 'Login exitoso'
    else
      flash.now[:alert] = 'Credenciales inválidas'
      render :new, status: :unprocessable_entity
    end
  end
  
  def destroy
    session[:user_id] = nil
    session[:username] = nil
    redirect_to login_path, notice: 'Sesión cerrada'
  end
end 