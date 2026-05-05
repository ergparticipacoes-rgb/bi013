const fs = require('fs');
const path = require('path');

// Encontrar o arquivo JSON mais recente
const lighthouseDir = path.join(__dirname, '..', '.lighthouseci');
const files = fs.readdirSync(lighthouseDir)
  .filter(f => f.endsWith('.json') && f.startsWith('lhr-'))
  .map(f => ({
    name: f,
    path: path.join(lighthouseDir, f),
    time: fs.statSync(path.join(lighthouseDir, f)).mtime
  }))
  .sort((a, b) => b.time - a.time);

if (files.length === 0) {
  console.error('Nenhum arquivo de relatório Lighthouse encontrado');
  process.exit(1);
}

const latestFile = files[0].path;
console.log(`Lendo arquivo: ${files[0].name}`);

const report = JSON.parse(fs.readFileSync(latestFile, 'utf8'));

// Extrair métricas
const categories = report.categories || {};
const performance = categories.performance?.score ?? 0;
const accessibility = categories.accessibility?.score ?? 0;
const seo = categories.seo?.score ?? 0;
const bestPractices = categories['best-practices']?.score ?? 0;
const pwa = categories.pwa?.score ?? 0;

// Converter para escala 0-100
const toPercent = (score) => Math.round((score ?? 0) * 100);

const metrics = {
  performance: toPercent(performance),
  accessibility: toPercent(accessibility),
  seo: toPercent(seo),
  bestPractices: toPercent(bestPractices),
  pwa: toPercent(pwa),
  average: Math.round((
    toPercent(performance) +
    toPercent(accessibility) +
    toPercent(seo) +
    toPercent(bestPractices) +
    toPercent(pwa)
  ) / 5),
  fetchTime: report.fetchTime || new Date().toISOString(),
  lighthouseVersion: report.lighthouseVersion || 'unknown'
};

// Extrair métricas de performance detalhadas
const audits = report.audits || {};
const lcp = audits['largest-contentful-paint']?.numericValue ? 
  (audits['largest-contentful-paint'].numericValue / 1000).toFixed(1) : 'N/A';
const fcp = audits['first-contentful-paint']?.numericValue ? 
  (audits['first-contentful-paint'].numericValue / 1000).toFixed(1) : 'N/A';
const si = audits['speed-index']?.numericValue ? 
  (audits['speed-index'].numericValue / 1000).toFixed(1) : 'N/A';

metrics.lcp = lcp;
metrics.fcp = fcp;
metrics.si = si;

// Salvar métricas em arquivo JSON temporário
const metricsFile = path.join(__dirname, '..', '.lighthouse-metrics.json');
fs.writeFileSync(metricsFile, JSON.stringify(metrics, null, 2));

console.log(JSON.stringify(metrics, null, 2));

