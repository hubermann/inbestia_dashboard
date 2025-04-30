const esbuild = require('esbuild');
const config = require('../esbuild.config.js');
const fs = require('fs');
const path = require('path');

async function build() {
  try {
    console.log('🚀 Iniciando la construcción...');
    const startTime = Date.now();

    const result = await esbuild.build({
      ...config,
      metafile: true,
    });

    const endTime = Date.now();
    const buildTime = ((endTime - startTime) / 1000).toFixed(2);

    console.log(`✅ Construcción completada en ${buildTime}s`);

    // Analizar y guardar metadatos de la construcción
    if (result.metafile) {
      const outDir = path.join(process.cwd(), 'build-analytics');
      if (!fs.existsSync(outDir)) {
        fs.mkdirSync(outDir, { recursive: true });
      }

      // Guardar metafile para análisis
      fs.writeFileSync(
        path.join(outDir, 'meta.json'),
        JSON.stringify(result.metafile, null, 2)
      );

      // Analizar tamaños de los bundles
      const bundles = Object.keys(result.metafile.outputs).map((file) => {
        const output = result.metafile.outputs[file];
        return {
          file: path.basename(file),
          size: (output.bytes / 1024).toFixed(2) + ' KB',
          imports: output.imports.length,
        };
      });

      console.log('\n📦 Análisis de bundles:');
      console.table(bundles);

      // Guardar análisis
      fs.writeFileSync(
        path.join(outDir, 'analysis.json'),
        JSON.stringify({
          buildTime,
          bundles,
          timestamp: new Date().toISOString(),
        }, null, 2)
      );
    }

  } catch (error) {
    console.error('❌ Error en la construcción:', error);
    process.exit(1);
  }
}

build(); 