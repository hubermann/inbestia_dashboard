const esbuild = require('esbuild');
const config = require('../esbuild.config.js');

async function build() {
  try {
    console.log('🚀 Iniciando la construcción...');
    console.log('Configuración:', JSON.stringify(config, null, 2));
    
    const startTime = Date.now();
    const isWatch = process.argv.includes('--watch');

    if (isWatch) {
      // Modo watch
      const ctx = await esbuild.context(config);
      await ctx.watch();
      console.log('👀 Observando cambios...');
    } else {
      // Build único
      await esbuild.build(config);
      
      const endTime = Date.now();
      const buildTime = ((endTime - startTime) / 1000).toFixed(2);
      console.log(`✅ Construcción completada en ${buildTime}s`);
    }
  } catch (error) {
    console.error('❌ Error en la construcción:', error);
    process.exit(1);
  }
}

build();
