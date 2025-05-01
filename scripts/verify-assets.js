/**
 * Script para verificar directorios y permisos de assets
 * 
 * Uso:
 * node scripts/verify-assets.js
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando directorios y permisos para assets...');

// Verificar directorios y permisos
const dirs = [
  'public',
  'public/assets',
  'public/assets/chunks',
  'public/assets/assets'
];

dirs.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`📁 Creando directorio: ${dir}`);
    fs.mkdirSync(fullPath, { recursive: true });
  }
  
  try {
    // Verificar permisos de escritura
    fs.accessSync(fullPath, fs.constants.W_OK);
    console.log(`✅ Directorio con permisos correctos: ${dir}`);
  } catch (err) {
    console.error(`❌ Error de permisos en ${dir}: ${err.message}`);
  }
});

// Verificar que application.js existe
const mainJs = path.join(process.cwd(), 'public/assets/application.js');
if (fs.existsSync(mainJs)) {
  console.log('✅ application.js existe');
} else {
  console.error('❌ application.js no existe - ejecuta yarn build');
}

// Verificar si hay chunks generados
const chunksDir = path.join(process.cwd(), 'public/assets/chunks');
if (fs.existsSync(chunksDir)) {
  const chunks = fs.readdirSync(chunksDir);
  
  if (chunks.length > 0) {
    console.log(`✅ ${chunks.length} chunks encontrados en public/assets/chunks/`);
  } else {
    console.log('⚠️ No se encontraron chunks - puede ser normal para builds pequeños');
  }
} else {
  console.log('⚠️ Directorio de chunks no existe');
}

// Verificar configuración de application.html.erb
const layoutFile = path.join(process.cwd(), 'app/views/layouts/application.html.erb');
if (fs.existsSync(layoutFile)) {
  const layoutContent = fs.readFileSync(layoutFile, 'utf-8');
  
  if (layoutContent.includes('type="module"') && layoutContent.includes('/assets/application.js')) {
    console.log('✅ Configuración correcta en application.html.erb');
  } else {
    console.error('❌ Posible problema en application.html.erb:');
    console.error('   Asegúrate de tener <script type="module" src="/assets/application.js"></script>');
  }
} else {
  console.error('❌ No se encontró application.html.erb');
}

console.log('\n📝 Resumen:');
console.log('1. Si todos los directorios tienen ✅, los permisos son correctos');
console.log('2. Si application.js no existe, ejecuta yarn build');
console.log('3. Si hay errores en application.html.erb, verifica la configuración');
console.log('\n💡 Para solucionar problemas, ejecuta:');
console.log('   yarn clean && yarn build:dev');
