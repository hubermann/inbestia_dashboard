const esbuild = require('esbuild');
const path = require('path');

const isProd = process.env.RAILS_ENV === 'production';

async function build() {
  const context = await esbuild.context({
    entryPoints: ['app/javascript/application.js'],
    bundle: true,
    sourcemap: !isProd,
    outdir: path.join(process.cwd(), 'app/assets/builds'),
    publicPath: '/assets',
    loader: {
      '.js': 'jsx',
      '.png': 'file',
      '.svg': 'file',
      '.ttf': 'file',
    },
    splitting: true,
    format: 'esm',
    minify: isProd,
    target: ['es2020'],
    plugins: [
      // Plugin para CSS Modules
      {
        name: 'css-module',
        setup(build) {
          build.onResolve({ filter: /\.module\.css$/ }, args => ({
            path: args.path,
            namespace: 'css-module',
          }));
        },
      },
    ],
  });

  if (process.argv.includes('--watch')) {
    await context.watch();
  } else {
    await context.rebuild();
    await context.dispose();
  }
}

build().catch(e => {
  console.error(e);
  process.exit(1);
}); 