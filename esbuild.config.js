const esbuild = require('esbuild');
const path = require('path');
const { gzipSync } = require('zlib');
const fs = require('fs');

const isProd = process.env.NODE_ENV === 'production';

/** @type {import('esbuild').BuildOptions} */
const config = {
  entryPoints: ['app/javascript/application.js'],
  bundle: true,
  sourcemap: !isProd,
  minify: isProd,
  target: ['chrome58', 'firefox57', 'safari11', 'edge18'],
  outdir: path.join(process.cwd(), 'app/assets/builds'),
  publicPath: '/assets',
  loader: {
    '.js': 'jsx',
    '.png': 'file',
    '.jpg': 'file',
    '.gif': 'file',
    '.svg': 'file',
    '.woff': 'file',
    '.woff2': 'file',
    '.ttf': 'file',
    '.eot': 'file',
  },
  plugins: [
    {
      name: 'gzip',
      setup(build) {
        build.onEnd(async (result) => {
          if (isProd) {
            const files = await fs.promises.readdir(result.outdir);
            for (const file of files) {
              if (file.endsWith('.js') || file.endsWith('.css')) {
                const filePath = path.join(result.outdir, file);
                const content = await fs.promises.readFile(filePath);
                const compressed = gzipSync(content);
                await fs.promises.writeFile(`${filePath}.gz`, compressed);
              }
            }
          }
        });
      },
    },
  ],
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
  },
  metafile: true,
  splitting: true,
  format: 'esm',
  chunkNames: 'chunks/[name]-[hash]',
  assetNames: 'assets/[name]-[hash]',
  conditions: ['browser', 'module'],
  treeShaking: true,
  logLevel: 'info',
  pure: ['console.log', 'console.info', 'console.debug', 'console.warn'],
  mainFields: ['browser', 'module', 'main'],
  platform: 'browser',
  charset: 'utf8',
  legalComments: isProd ? 'none' : 'inline',
};

if (isProd) {
  config.drop = ['debugger', 'console'];
  config.minifyWhitespace = true;
  config.minifyIdentifiers = true;
  config.minifySyntax = true;
  config.mangleProps = /^_/;
  config.ignoreAnnotations = true;
  config.dropLabels = ['DEBUG'];
  config.pure.push(
    'console.error',
    'assert',
    'assert.*',
    'process.env.NODE_ENV'
  );
}

module.exports = config; 