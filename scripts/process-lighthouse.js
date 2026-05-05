const fs = require('fs');
const path = require('path');

console.log('📊 Processando relatórios Lighthouse...\n');

// Encontrar o último relatório JSON
const lhciDir = path.join(process.cwd(), '.lighthouseci');
const files = fs.readdirSync(lhciDir)
  .filter(f => f.endsWith('.json') && f.startsWith('lhr-'))
  .sort()
  .reverse();

if (files.length === 0) {
  console.error('❌ Nenhum relatório Lighthouse encontrado');
  process.exit(1);
}

const latestReport = path.join(lhciDir, files[0]);
console.log(`📄 Lendo relatório: ${files[0]}\n`);

const report = JSON.parse(fs.readFileSync(latestReport, 'utf8'));

// Extrair métricas
const categories = report.categories || {};
const scores = {
  performance: Math.round((categories.performance?.score || 0) * 100),
  accessibility: Math.round((categories.accessibility?.score || 0) * 100),
  seo: Math.round((categories.seo?.score || 0) * 100),
  bestPractices: Math.round((categories['best-practices']?.score || 0) * 100),
  pwa: Math.round((categories.pwa?.score || 0) * 100)
};

// Calcular média
const validScores = Object.values(scores).filter(s => s > 0);
const average = Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length);

// Calcular tamanho do bundle
let bundleSize = '-- MB';
try {
  const nextDir = path.join(process.cwd(), '.next');
  if (fs.existsSync(nextDir)) {
    const getDirSize = (dir) => {
      let size = 0;
      try {
        const files = fs.readdirSync(dir);
        files.forEach(file => {
          const filePath = path.join(dir, file);
          const stat = fs.statSync(filePath);
          if (stat.isDirectory()) {
            size += getDirSize(filePath);
          } else {
            size += stat.size;
          }
        });
      } catch (e) {
        // Ignorar erros
      }
      return size;
    };
    const totalSize = getDirSize(nextDir);
    bundleSize = (totalSize / 1024 / 1024).toFixed(2) + ' MB';
  }
} catch (e) {
  // Ignorar
}

// Extrair observações dos audits
const audits = report.audits || {};
const observations = {
  performance: [],
  accessibility: [],
  seo: [],
  bestPractices: []
};

// Performance
if (audits['render-blocking-resources']?.score === 1) {
  observations.performance.push('✅ Render-blocking resources otimizados');
}
if (audits['uses-optimized-images']?.score === 1) {
  observations.performance.push('✅ Imagens otimizadas');
}
if (audits['uses-text-compression']?.score === 1) {
  observations.performance.push('✅ Compressão de texto ativa');
}
if (audits['uses-responsive-images']?.score === 1) {
  observations.performance.push('✅ Imagens responsivas');
}
if (audits['modern-image-formats']?.score === 1) {
  observations.performance.push('✅ Formatos modernos de imagem (AVIF/WebP)');
}
if (audits['lazy-loading-images']?.score === 1) {
  observations.performance.push('✅ Lazy loading de imagens ativo');
}

// Acessibilidade
if (audits['color-contrast']?.score === 1) {
  observations.accessibility.push('✅ Contraste de cores adequado');
} else if (audits['color-contrast']) {
  observations.accessibility.push('⚠️  Verificar contraste de cores');
}
if (audits['aria-allowed-attr']?.score === 1) {
  observations.accessibility.push('✅ Atributos ARIA válidos');
}
if (audits['aria-hidden-body']?.score === 1) {
  observations.accessibility.push('✅ ARIA hidden configurado corretamente');
}

// SEO
if (audits['meta-description']?.score === 1) {
  observations.seo.push('✅ Meta description presente');
}
if (audits['document-title']?.score === 1) {
  observations.seo.push('✅ Título do documento configurado');
}
if (audits['canonical']?.score === 1) {
  observations.seo.push('✅ URLs canônicas configuradas');
}
if (audits['structured-data']?.score === 1) {
  observations.seo.push('✅ Structured data (JSON-LD) presente');
}

// Best Practices
if (audits['uses-https']?.score === 1) {
  observations.bestPractices.push('✅ HTTPS configurado');
}
if (audits['no-vulnerable-libraries']?.score === 1) {
  observations.bestPractices.push('✅ Sem bibliotecas vulneráveis');
}
if (audits['csp-xss']?.score === 1) {
  observations.bestPractices.push('✅ Content Security Policy ativo');
}

// Contar warnings e erros
let warnings = 0;
let errors = 0;
Object.values(audits).forEach(audit => {
  if (audit.score === null || audit.score < 1) {
    if (audit.score === 0) errors++;
    else warnings++;
  }
});

// Exportar dados
module.exports = {
  scores,
  average,
  bundleSize,
  observations,
  warnings,
  errors,
  report
};

// Exibir resumo
console.log('='.repeat(70));
console.log('📊 RELATÓRIO LIGHTHOUSE — BUSCA IMÓVEIS 013 HUB');
console.log('='.repeat(70));
console.log(`Performance:        ${scores.performance} / 100`);
console.log(`Acessibilidade:     ${scores.accessibility} / 100`);
console.log(`SEO:                ${scores.seo} / 100`);
console.log(`Boas Práticas:      ${scores.bestPractices} / 100`);
if (scores.pwa > 0) {
  console.log(`PWA:                ${scores.pwa} / 100`);
}
console.log('='.repeat(70));
console.log(`Média Geral:        ${average} / 100`);
console.log('='.repeat(70));
console.log(`Bundle Total:       ${bundleSize}`);
console.log(`Warnings:            ${warnings} (não críticos)`);
console.log(`Erros:              ${errors}`);
console.log('='.repeat(70));
console.log('');

