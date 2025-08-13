const esbuild = require('esbuild');
const path = require('path');
const fs = require('fs');

const isProd = process.env.NODE_ENV === 'production';
const isWatch = process.argv.includes('--watch');

console.log('🚀 esbuild configuration:');
console.log('- Mode:', isProd ? 'production' : 'development');
console.log('- Watch:', isWatch ? 'enabled' : 'disabled');

// Ensure the build directory exists
const buildDir = path.join(process.cwd(), 'public/assets');
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir, { recursive: true });
  console.log(`📁 Directory created: ${buildDir}`);
}

// Ensure chunks directory exists
const chunksDir = path.join(buildDir, 'chunks');
if (!fs.existsSync(chunksDir)) {
  fs.mkdirSync(chunksDir, { recursive: true });
  console.log(`📁 Directory created: ${chunksDir}`);
}

// Define entry points for each page
const entryPoints = {
  // Common layout loaded on all pages
  'layout_bundle': 'app/javascript/layout_bundle.js',
  
  // Legacy SPA application (will be phased out)
  'application': 'app/javascript/application.js',
  
  // Page-specific bundles
  'dashboard': 'app/javascript/pages/dashboard.js',
  'asset_analysis': 'app/javascript/pages/asset_analysis.js',
  'asset_comparison': 'app/javascript/pages/asset_comparison.js',
  'historical_data': 'app/javascript/pages/historical_data.js',
  'technical_indicators': 'app/javascript/pages/technical_indicators.js',
  'system_monitoring': 'app/javascript/pages/system_monitoring.js',
  'configuration': 'app/javascript/pages/configuration.js',
  'ml_configuration': 'app/javascript/ml_configuration.js',
};

async function build() {
  try {
    // Create page-specific JS files if they don't exist
    Object.entries(entryPoints).forEach(([name, entryPath]) => {
      if (name.startsWith('page_') || ['dashboard', 'asset_analysis', 'asset_comparison', 'historical_data', 'technical_indicators', 'system_monitoring', 'configuration', 'ml_configuration'].includes(name)) {
        const dirPath = path.dirname(entryPath);
        if (!fs.existsSync(dirPath)) {
          fs.mkdirSync(dirPath, { recursive: true });
          console.log(`📁 Directory created: ${dirPath}`);
        }
        
        if (!fs.existsSync(entryPath)) {
          // Create a basic template for the page component
          const template = `// ${name} page component
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { ConfigProvider, theme, Card, Row, Col } from 'antd';

const ${name.charAt(0).toUpperCase() + name.slice(1).replace(/_([a-z])/g, g => g[1].toUpperCase())} = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    // Simulate loading data
    const timer = setTimeout(() => {
      setData({ title: '${name.charAt(0).toUpperCase() + name.slice(1).replace(/_([a-z])/g, g => g[1].toUpperCase())} Page' });
      setLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="${name}-container">
      <Card loading={loading} title={data?.title || 'Loading...'}>
        <p>This is the ${name.replace(/_/g, ' ')} page component.</p>
      </Card>
    </div>
  );
};

// Mount the component when the document is ready
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('${name}-container');
  
  if (container) {
    const root = createRoot(container);
    
    // Get the theme from the body class
    const isDarkMode = document.body.classList.contains('dark-theme');
    
    root.render(
      <ConfigProvider
        theme={{
          algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
          token: {
            colorPrimary: '#1677ff',
            borderRadius: 6,
          },
        }}
      >
        <${name.charAt(0).toUpperCase() + name.slice(1).replace(/_([a-z])/g, g => g[1].toUpperCase())} />
      </ConfigProvider>
    );
  }
});
`;
          fs.writeFileSync(entryPath, template);
          console.log(`📄 Created template for: ${entryPath}`);
        }
      }
    });
    
    const context = await esbuild.context({
      entryPoints,
      bundle: true,
      sourcemap: !isProd,
      outdir: buildDir,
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
              console.log(`📦 Build completed with ${result.errors.length} errors`);
              
              // Log generated outputs
              if (result.metafile) {
                const outputs = Object.keys(result.metafile.outputs);
                console.log(`🗂 Generated files (${outputs.length}):`);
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
      console.log('👀 Starting watch mode...');
      await context.watch();
    } else {
      console.log('🔨 Building...');
      const result = await context.rebuild();
      console.log('✅ Build completed');
      await context.dispose();
    }
  } catch (error) {
    console.error('❌ Build error:', error);
    process.exit(1);
  }
}

build().catch(e => {
  console.error('❌ Build error:', e);
  process.exit(1);
});