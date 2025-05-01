const esbuild = require('esbuild');
const path = require('path');
const { gzipSync } = require('zlib');
const fs = require('fs');

const isProd = process.env.NODE_ENV === 'production';
const isWatch = process.argv.includes('--watch');

console.log(`Modo: ${isProd ? 'producción' : 'desarrollo'} ${isWatch ? '(watch)' : ''}`);

// Definir los plugins
const plugins = [
  // Plugin para manejo de assets estáticos
  {
    name: 'assets-plugin',
    setup(build) {
      build.onResolve({ filter: /\.(png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot)$/ }, args => {
        const assetPath = path.join(path.dirname(args.importer), args.path);
        return { path: assetPath, external: true };
      });
    }
  },
  // Plugin para generar gzip en producción
  {
    name: 'gzip',
    setup(build) {
      build.onEnd(async (result) => {
        if (isProd) {
          try {
            const outdir = path.join(process.cwd(), 'app/assets/builds');
            const files = await fs.promises.readdir(outdir);
            console.log(`Comprimiendo ${files.length} archivos...`);
            
            for (const file of files) {
              if (file.endsWith('.js') || file.endsWith('.css')) {
                const filePath = path.join(outdir, file);
                const content = await fs.promises.readFile(filePath);
                const compressed = gzipSync(content);
                await fs.promises.writeFile(`${filePath}.gz`, compressed);
                console.log(`Comprimido: ${file}`);
              }
            }
          } catch (error) {
            console.error('Error al comprimir archivos:', error);
          }
        }
      });
    },
  },
  // Plugin de logging
  {
    name: 'logger',
    setup(build) {
      build.onStart(() => {
        console.log('🚀 Iniciando compilación...');
      });
      
      build.onEnd(result => {
        if (result.errors.length) {
          console.error(`❌ Compilación finalizada con ${result.errors.length} errores`);
        } else {
          console.log('✅ Compilación exitosa');
        }
      });
    }
  }
];

// Configuración principal
/** @type {import('esbuild').BuildOptions} */
const config = {
  entryPoints: ['app/javascript/application.js'],
  bundle: true,
  sourcemap: !isProd,
  minify: isProd,
  target: ['es2020', 'chrome70', 'firefox70', 'safari11'],
  outdir: path.join(process.cwd(), 'app/assets/builds'),
  publicPath: '/assets',
  loader: {
    '.js': 'jsx',
    '.jsx': 'jsx',
    '.png': 'file',
    '.jpg': 'file',
    '.gif': 'file',
    '.svg': 'file',
    '.woff': 'file',
    '.woff2': 'file',
    '.ttf': 'file',
    '.eot': 'file',
  },
  plugins: plugins,
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
    'React.createElement': 'react.createElement',
  },
  watch: isWatch && {
    onRebuild(error, result) {
      if (error) {
        console.error('❌ Error en la reconstrucción:', error);
      } else {
        console.log('✅ Reconstrucción exitosa');
      }
    },
  },
  logLevel: 'info',
  pure: ['console.debug'],
  platform: 'browser',
  charset: 'utf8',
  format: 'esm',
  jsx: 'automatic', // Habilita la transformación JSX automática para React 17+
  jsxFactory: 'React.createElement',
  jsxFragment: 'React.Fragment',
};

if (isProd) {
  config.drop = ['debugger'];
  config.minifyWhitespace = true;
  config.minifyIdentifiers = true;
  config.minifySyntax = true;
  config.ignoreAnnotations = true;
}

module.exports = config;
