const puppeteer = require('puppeteer');
const lighthouse = require('lighthouse');
const { writeFileSync } = require('fs');
const { join } = require('path');

// Configuración del entorno
const BASE_URL = process.env.APP_URL || 'http://localhost:8080';
const ROUTES_TO_TEST = [
  '/dashboard',
  '/health',
  '/analytics',
  '/settings'
];

const METRICS_TO_COLLECT = [
  'first-contentful-paint',
  'largest-contentful-paint',
  'first-input-delay',
  'cumulative-layout-shift',
  'speed-index',
  'total-blocking-time',
  'interactive'
];

async function setupAuthentication(page) {
  // Simular autenticación estableciendo el token en localStorage
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('authToken', 'test-token');
    localStorage.setItem('user', JSON.stringify({
      id: 1,
      name: 'Test User',
      role: 'admin'
    }));
  });
}

async function waitForAppLoad(page) {
  try {
    // Esperar a que la aplicación esté cargada
    await page.waitForSelector('#root', { timeout: 10000 });
    // Esperar a que desaparezca el loading inicial si existe
    await page.waitForFunction(() => {
      const loadingEl = document.querySelector('.ant-spin-spinning');
      return !loadingEl || loadingEl.style.display === 'none';
    }, { timeout: 10000 });
  } catch (error) {
    console.warn('⚠️ Advertencia: Timeout esperando carga completa');
  }
}

async function runPerformanceTest() {
  console.log('🚀 Iniciando pruebas de rendimiento...\n');
  console.log(`📌 URL base: ${BASE_URL}\n`);

  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: {
      width: 1920,
      height: 1080
    },
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--disable-gpu'
    ]
  });

  const results = {
    timestamp: new Date().toISOString(),
    routes: {}
  };

  for (const route of ROUTES_TO_TEST) {
    console.log(`📊 Analizando ruta: ${route}`);
    
    const page = await browser.newPage();
    await setupAuthentication(page);
    
    // Habilitar métricas de rendimiento
    await page.setCacheEnabled(false);
    await page.coverage.startJSCoverage();
    await page.coverage.startCSSCoverage();

    try {
      const start = Date.now();
      await page.goto(`${BASE_URL}${route}`, {
        waitUntil: 'networkidle0',
        timeout: 30000
      });

      await waitForAppLoad(page);
      const loadTime = Date.now() - start;

      // Ejecutar Lighthouse
      try {
        const { lhr } = await lighthouse(page.url(), {
          port: (new URL(browser.wsEndpoint())).port,
          output: 'json',
          onlyCategories: ['performance'],
          quiet: true
        });

        // Recolectar cobertura de código
        const jsCoverage = await page.coverage.stopJSCoverage();
        const cssCoverage = await page.coverage.stopCSSCoverage();

        // Calcular uso de JS y CSS
        const jsUsed = jsCoverage.reduce((total, entry) => total + entry.text.length, 0);
        const cssUsed = cssCoverage.reduce((total, entry) => total + entry.text.length, 0);

        // Recolectar métricas de Web Vitals
        const metrics = {};
        for (const metric of METRICS_TO_COLLECT) {
          metrics[metric] = lhr.audits[metric]?.numericValue || 0;
        }

        results.routes[route] = {
          loadTime,
          metrics,
          performance: lhr.categories.performance.score * 100,
          resourceSizes: {
            js: jsUsed / 1024, // KB
            css: cssUsed / 1024 // KB
          }
        };

        console.log(`✅ Análisis completado para: ${route}\n`);
      } catch (lighthouseError) {
        console.error(`⚠️ Error en Lighthouse para ${route}:`, lighthouseError.message);
        results.routes[route] = {
          loadTime,
          error: `Lighthouse error: ${lighthouseError.message}`,
          resourceSizes: {
            js: 0,
            css: 0
          }
        };
      }
    } catch (error) {
      console.error(`❌ Error en ruta ${route}:`, error.message);
      results.routes[route] = {
        error: error.message
      };
    } finally {
      await page.close();
    }
  }

  await browser.close();

  // Guardar resultados
  const outputPath = join(__dirname, '../tmp/performance-results.json');
  writeFileSync(outputPath, JSON.stringify(results, null, 2));

  // Mostrar resumen
  console.log('\n📈 Resumen de rendimiento:');
  for (const [route, data] of Object.entries(results.routes)) {
    console.log(`\n🔍 ${route}`);
    if (data.error) {
      console.log(`   ❌ Error: ${data.error}`);
      continue;
    }
    console.log(`   Performance Score: ${data.performance?.toFixed(1) || 'N/A'}%`);
    console.log(`   Load Time: ${data.loadTime}ms`);
    if (data.metrics) {
      console.log(`   FCP: ${data.metrics['first-contentful-paint']?.toFixed(1) || 'N/A'}ms`);
      console.log(`   LCP: ${data.metrics['largest-contentful-paint']?.toFixed(1) || 'N/A'}ms`);
      console.log(`   CLS: ${data.metrics['cumulative-layout-shift']?.toFixed(3) || 'N/A'}`);
    }
    console.log(`   JS Size: ${data.resourceSizes.js?.toFixed(1) || 'N/A'}KB`);
    console.log(`   CSS Size: ${data.resourceSizes.css?.toFixed(1) || 'N/A'}KB`);
  }
}

// Ejecutar pruebas
runPerformanceTest().catch(console.error); 