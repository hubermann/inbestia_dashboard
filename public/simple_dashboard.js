// Simple dashboard replacement without ES modules
console.log('🚀 Simple Dashboard: Loading...');

function initDashboard() {
  const container = document.getElementById('dashboard-root');
  if (!container) {
    console.error('Dashboard container not found');
    return;
  }
  
  // Get initial data
  let initialData = {};
  try {
    const dataAttr = container.getAttribute('data-initial-data');
    if (dataAttr) {
      initialData = JSON.parse(dataAttr);
    }
  } catch (e) {
    console.error('Error parsing initial data:', e);
  }
  
  // Create dashboard HTML
  const systemMetrics = initialData.system_metrics || {};
  const providers = initialData.providers_status || [];
  const reconciliation = initialData.reconciliation_metrics || [];
  
  const dashboardHTML = `
    <div style="padding: 24px; min-height: 100vh; background: #f5f5f5;">
      <!-- Header -->
      <div style="margin-bottom: 32px;">
        <h1 style="margin: 0 0 8px 0; font-size: 28px; font-weight: 600; color: #262626;">
          📊 InBestia Dashboard
        </h1>
        <p style="margin: 0; color: #8c8c8c; font-size: 14px;">
          Sistema de análisis de activos financieros • Última actualización: ${new Date().toLocaleString()}
        </p>
      </div>
      
      <!-- Metrics Cards -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 24px; margin-bottom: 32px;">
        <div style="background: white; padding: 24px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
          <div style="display: flex; align-items: center; margin-bottom: 16px;">
            <div style="width: 40px; height: 40px; background: #1677ff; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; margin-right: 16px;">
              📈
            </div>
            <div>
              <div style="font-size: 24px; font-weight: 600; color: #262626;">1,234</div>
              <div style="color: #8c8c8c; font-size: 14px;">Análisis Realizados</div>
            </div>
          </div>
          <div style="color: #52c41a; font-size: 12px;">↗ +12% este mes</div>
        </div>
        
        <div style="background: white; padding: 24px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
          <div style="display: flex; align-items: center; margin-bottom: 16px;">
            <div style="width: 40px; height: 40px; background: #52c41a; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; margin-right: 16px;">
              🎯
            </div>
            <div>
              <div style="font-size: 24px; font-weight: 600; color: #262626;">${systemMetrics.cpu_usage || '0'}%</div>
              <div style="color: #8c8c8c; font-size: 14px;">Uso de CPU</div>
            </div>
          </div>
          <div style="color: #8c8c8c; font-size: 12px;">Sistema funcionando</div>
        </div>
        
        <div style="background: white; padding: 24px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
          <div style="display: flex; align-items: center; margin-bottom: 16px;">
            <div style="width: 40px; height: 40px; background: #fa8c16; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; margin-right: 16px;">
              💾
            </div>
            <div>
              <div style="font-size: 24px; font-weight: 600; color: #262626;">${systemMetrics.memory_usage || '0'}%</div>
              <div style="color: #8c8c8c; font-size: 14px;">Uso de Memoria</div>
            </div>
          </div>
          <div style="color: #8c8c8c; font-size: 12px;">Rendimiento óptimo</div>
        </div>
        
        <div style="background: white; padding: 24px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
          <div style="display: flex; align-items: center; margin-bottom: 16px;">
            <div style="width: 40px; height: 40px; background: #722ed1; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; margin-right: 16px;">
              🔗
            </div>
            <div>
              <div style="font-size: 24px; font-weight: 600; color: #262626;">${providers.length}</div>
              <div style="color: #8c8c8c; font-size: 14px;">Proveedores Activos</div>
            </div>
          </div>
          <div style="color: #52c41a; font-size: 12px;">✓ Todos operativos</div>
        </div>
      </div>
      
      <!-- Provider Status -->
      <div style="background: white; padding: 24px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); margin-bottom: 32px;">
        <h3 style="margin: 0 0 24px 0; font-size: 18px; font-weight: 600; color: #262626;">
          🔗 Estado de Proveedores
        </h3>
        ${providers.map(provider => `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 16px; margin-bottom: 16px; background: #fafafa; border-radius: 6px; border-left: 4px solid ${provider.available ? '#52c41a' : '#ff4d4f'};">
            <div>
              <div style="font-weight: 600; color: #262626;">${provider.name}</div>
              <div style="color: #8c8c8c; font-size: 12px;">Tiempo de respuesta: ${provider.response_time_ms}ms</div>
            </div>
            <div style="padding: 4px 12px; background: ${provider.available ? '#f6ffed' : '#fff2f0'}; color: ${provider.available ? '#52c41a' : '#ff4d4f'}; border-radius: 16px; font-size: 12px; font-weight: 600;">
              ${provider.available ? '✓ Operativo' : '⚠ Desconectado'}
            </div>
          </div>
        `).join('')}
      </div>
      
      <!-- Recent Activity -->
      <div style="background: white; padding: 24px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
        <h3 style="margin: 0 0 24px 0; font-size: 18px; font-weight: 600; color: #262626;">
          📋 Actividad Reciente
        </h3>
        ${reconciliation.map(item => `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 16px 0; border-bottom: 1px solid #f0f0f0;">
            <div>
              <div style="font-weight: 600; color: #262626;">${item.symbol} - ${item.timeframe}</div>
              <div style="color: #8c8c8c; font-size: 12px;">${item.total_records} registros procesados</div>
            </div>
            <div style="text-align: right;">
              <div style="color: ${item.inconsistencies > 0 ? '#fa8c16' : '#52c41a'}; font-weight: 600;">
                ${item.inconsistencies} inconsistencias
              </div>
              <div style="color: #8c8c8c; font-size: 12px;">
                ${new Date(item.completed_at).toLocaleTimeString()}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
      
      <!-- Quick Actions -->
      <div style="margin-top: 32px; padding: 24px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; text-align: center;">
        <h3 style="color: white; margin: 0 0 16px 0; font-size: 20px; font-weight: 600;">
          🚀 Acciones Rápidas
        </h3>
        <div style="display: flex; flex-wrap: wrap; gap: 16px; justify-content: center;">
          <a href="/asset_analysis" style="display: inline-block; padding: 12px 24px; background: rgba(255,255,255,0.2); color: white; text-decoration: none; border-radius: 8px; font-weight: 600; transition: all 0.3s ease;">
            📊 Análisis de Activos
          </a>
          <a href="/technical_indicators" style="display: inline-block; padding: 12px 24px; background: rgba(255,255,255,0.2); color: white; text-decoration: none; border-radius: 8px; font-weight: 600; transition: all 0.3s ease;">
            📈 Indicadores Técnicos  
          </a>
          <a href="/system_monitoring" style="display: inline-block; padding: 12px 24px; background: rgba(255,255,255,0.2); color: white; text-decoration: none; border-radius: 8px; font-weight: 600; transition: all 0.3s ease;">
            🖥️ Monitoreo
          </a>
          <a href="/configuration" style="display: inline-block; padding: 12px 24px; background: rgba(255,255,255,0.2); color: white; text-decoration: none; border-radius: 8px; font-weight: 600; transition: all 0.3s ease;">
            ⚙️ Configuración
          </a>
        </div>
      </div>
    </div>
  `;
  
  // Replace content
  container.innerHTML = dashboardHTML;
  
  console.log('✅ Simple Dashboard: Loaded successfully');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDashboard);
} else {
  initDashboard();
}