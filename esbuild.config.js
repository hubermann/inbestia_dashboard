const esbuild = require('esbuild');
const path = require('path');
const fs = require('fs');

const isProd = process.env.NODE_ENV === 'production';
const isWatch = process.argv.includes('--watch');

console.log('🚀 Configuración de esbuild:');
console.log('- Modo:', isProd ? 'producción' : 'desarrollo');
console.log('- Watch:', isWatch ? 'activado' : 'desactivado');

// Asegurar que el directorio de builds existe
const buildDir = path.join(process.cwd(), 'public/assets');
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir, { recursive: true });
  console.log(`📁 Directorio creado: ${buildDir}`);
}

async function build() {
  const context = await esbuild.context({
    entryPoints: ['app/javascript/application.js'],
    bundle: true,
    sourcemap: !isProd,
    outdir: buildDir, // Cambiar a public/assets para servir archivos directamente
    publicPath: '/assets/',
    loader: {
      '.js': 'jsx',
      '.jsx': 'jsx',
      '.png': 'file',
      '.svg': 'file',
      '.ttf': 'file',
      '.css': 'css',
    },
    splitting: true,
    format: 'esm',
    chunkNames: 'chunks/[name]-[hash]',
    assetNames: 'assets/[name]-[hash]',
    minify: isProd,
    target: ['es2020'],
    define: {
      'process.env.NODE_ENV': JSON.stringify(isProd ? 'production' : 'development'),
    },
    metafile: true,
    plugins: [
      {
        name: 'log-build',
        setup(build) {
          build.onEnd(result => {
            console.log(`📦 Build completado con ${result.errors.length} errores`);
            
            // Registrar los outputs generados
            if (result.metafile) {
              const outputs = Object.keys(result.metafile.outputs);
              console.log(`🗂 Archivos generados (${outputs.length}):`);
              outputs.forEach(file => {
                console.log(`- ${path.relative(process.cwd(), file)}`);
              });
            }
          });
        }
      }
    ],
  });

  if (isWatch) {
    console.log('👀 Iniciando modo watch...');
    await context.watch();
  } else {
    console.log('🔨 Construyendo...');
    const result = await context.rebuild();
    console.log('✅ Construcción completada');
    await context.dispose();
  }
}

build().catch(e => {
  console.error('❌ Error en la construcción:', e);
  process.exit(1);
});