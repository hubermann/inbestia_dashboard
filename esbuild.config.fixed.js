// esbuild.config.js - Version with fallback to esbuild-wasm
let esbuild;

try {
  // Try to use the native esbuild first
  esbuild = require('esbuild');
  console.log('✅ Using native esbuild');
} catch (error) {
  console.warn('⚠️  Native esbuild failed, falling back to esbuild-wasm');
  console.warn('💡 Install esbuild-wasm: npm install esbuild-wasm');
  
  try {
    // Fallback to esbuild-wasm (slower but works everywhere)
    esbuild = require('esbuild-wasm');
    console.log('✅ Using esbuild-wasm (slower but compatible)');
  } catch (wasmError) {
    console.error('❌ Neither esbuild nor esbuild-wasm work');
    console.error('💡 Try: npm install esbuild-wasm');
    process.exit(1);
  }
}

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

// Simple entry points - focusing on what we need
const entryPoints = {
  'application': 'app/javascript/application.js',
  'asset_analysis': 'app/javascript/pages/asset_analysis.js',
};

// Create asset_analysis.js if it doesn't exist
const assetAnalysisPath = 'app/javascript/pages/asset_analysis.js';
if (!fs.existsSync(assetAnalysisPath)) {
  const dirPath = path.dirname(assetAnalysisPath);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  
  // Create a working asset_analysis.js
  const assetAnalysisContent = `// Asset Analysis page - FIXED VERSION
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  ConfigProvider, 
  theme, 
  Card, 
  Row, 
  Col, 
  Input, 
  Button, 
  Select, 
  Spin, 
  Typography, 
  message 
} from 'antd';
import { SearchOutlined, StockOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const AssetAnalysis = ({ initialData }) => {
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [timeframe, setTimeframe] = useState('1h');
  const [analysisData, setAnalysisData] = useState(null);

  const analyzeAsset = async (symbol) => {
    setLoading(true);
    
    try {
      const response = await fetch('/api/v1/indicators', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': document.querySelector('[name="csrf-token"]').content
        },
        body: JSON.stringify({
          symbol: symbol,
          timeframe: timeframe,
          indicators: ['adx', 'rsi', 'ema']
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setAnalysisData(result);
        message.success(\`Analysis completed for \${symbol}\`);
      } else {
        message.error(result.error || 'Failed to analyze asset');
      }
    } catch (error) {
      console.error('Error analyzing asset:', error);
      message.error('Failed to analyze asset');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      analyzeAsset(searchQuery.trim().toUpperCase());
    }
  };

  return (
    <div className="asset-analysis-content" style={{ padding: '24px' }}>
      <Card title="Análisis de Activos" style={{ marginBottom: 24 }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Input
              size="large"
              placeholder="Ingresa símbolo (ej: YPF, AAPL, MSFT)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onPressEnter={handleSearch}
              prefix={<StockOutlined />}
            />
          </Col>
          <Col>
            <Select
              size="large"
              value={timeframe}
              onChange={setTimeframe}
              style={{ width: 120 }}
            >
              <Option value="5m">5 Min</Option>
              <Option value="15m">15 Min</Option>
              <Option value="1h">1 Hora</Option>
              <Option value="4h">4 Horas</Option>
              <Option value="1d">Diario</Option>
              <Option value="1w">Semanal</Option>
            </Select>
          </Col>
          <Col>
            <Button
              type="primary"
              size="large"
              icon={<SearchOutlined />}
              onClick={handleSearch}
              loading={loading}
              disabled={!searchQuery.trim()}
            >
              Analizar
            </Button>
          </Col>
        </Row>
      </Card>

      <Spin spinning={loading}>
        {analysisData && (
          <Card title={\`Resultado: \${analysisData.symbol}\`}>
            <Row gutter={16}>
              <Col span={8}>
                <Card size="small">
                  <Text strong>Timeframe:</Text>
                  <div>\${analysisData.timeframe}</div>
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Text strong>Fuente:</Text>
                  <div>\${analysisData.source}</div>
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Text strong>Indicadores:</Text>
                  <div>{\${Object.keys(analysisData.indicators || {}).join(', ')}}</div>
                </Card>
              </Col>
            </Row>
            
            {analysisData.indicators && (
              <Card title="Indicadores" style={{ marginTop: 16 }}>
                <Text>Los indicadores se cargan correctamente. MultiTemporalAnalysis disponible próximamente.</Text>
              </Card>
            )}
          </Card>
        )}
      </Spin>
    </div>
  );
};

// Mount the component
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('asset-analysis-root');
  
  if (container) {
    const root = createRoot(container);
    
    let initialData = null;
    try {
      const dataAttribute = container.getAttribute('data-initial-data');
      if (dataAttribute) {
        initialData = JSON.parse(dataAttribute);
      }
    } catch (error) {
      console.error('Error parsing initial data:', error);
    }
    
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
        <AssetAnalysis initialData={initialData} />
      </ConfigProvider>
    );
  }
});
`;
  
  fs.writeFileSync(assetAnalysisPath, assetAnalysisContent);
  console.log(`📄 Created: ${assetAnalysisPath}`);
}

async function build() {
  try {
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
              console.log(\`📦 Build completed with \${result.errors.length} errors\`);
              
              if (result.metafile) {
                const outputs = Object.keys(result.metafile.outputs);
                console.log(\`🗂 Generated files (\${outputs.length}):\`);
                outputs.forEach(file => {
                  console.log(\`- \${path.relative(process.cwd(), file)}\`);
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
      await context.rebuild();
      console.log('✅ Build completed');
      await context.dispose();
    }
  } catch (error) {
    console.error('❌ Build error:', error);
    process.exit(1);
  }
}

build().catch(e => {
  console.error('❌ Build failed:', e);
  process.exit(1);
});
