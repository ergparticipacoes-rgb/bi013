const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 Iniciando Auditoria Técnica - Busca Imóveis 013 Hub v5.0\n');
console.log('='.repeat(70));

const report = {
  timestamp: new Date().toISOString(),
  performance: {},
  accessibility: {},
  seo: {},
  security: {},
  bundle: {},
  nextjs: {},
  issues: [],
  recommendations: []
};

// 1. Verificar dependências
console.log('\n📦 1. Verificando Dependências...');
try {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const nodeModulesExists = fs.existsSync('node_modules');
  
  report.dependencies = {
    installed: nodeModulesExists,
    totalDeps: Object.keys(packageJson.dependencies || {}).length,
    totalDevDeps: Object.keys(packageJson.devDependencies || {}).length,
    nextVersion: packageJson.dependencies?.next || 'não encontrado',
    reactVersion: packageJson.dependencies?.react || 'não encontrado'
  };
  
  if (!nodeModulesExists) {
    report.issues.push('⚠️  node_modules não encontrado. Execute: npm install');
  } else {
    console.log('✅ Dependências instaladas');
    console.log(`   Next.js: ${report.dependencies.nextVersion}`);
    console.log(`   React: ${report.dependencies.reactVersion}`);
  }
} catch (error) {
  report.issues.push(`❌ Erro ao verificar dependências: ${error.message}`);
}

// 2. Verificar next.config.mjs
console.log('\n⚙️  2. Verificando next.config.mjs...');
try {
  const configContent = fs.readFileSync('next.config.mjs', 'utf8');
  
  const checks = {
    reactStrictMode: configContent.includes('reactStrictMode: true'),
    compress: configContent.includes('compress: true'),
    poweredByHeader: configContent.includes('poweredByHeader: false'),
    imageOptimization: configContent.includes('formats:'),
    securityHeaders: configContent.includes('Content-Security-Policy'),
    permissionsPolicy: configContent.includes('Permissions-Policy')
  };
  
  report.nextjs.config = checks;
  
  console.log(`✅ React Strict Mode: ${checks.reactStrictMode ? 'Ativo' : 'Inativo'}`);
  console.log(`✅ Compressão: ${checks.compress ? 'Ativa' : 'Inativa'}`);
  console.log(`✅ Powered By Header: ${checks.poweredByHeader ? 'Removido' : 'Presente'}`);
  console.log(`✅ Otimização de Imagens: ${checks.imageOptimization ? 'Configurada' : 'Não configurada'}`);
  console.log(`✅ CSP Header: ${checks.securityHeaders ? 'Configurado' : 'Não configurado'}`);
  console.log(`✅ Permissions Policy: ${checks.permissionsPolicy ? 'Configurado' : 'Não configurado'}`);
  
  if (!checks.securityHeaders) {
    report.issues.push('⚠️  Content-Security-Policy não configurado');
  }
  if (!checks.permissionsPolicy) {
    report.issues.push('⚠️  Permissions-Policy não configurado');
  }
} catch (error) {
  report.issues.push(`❌ Erro ao verificar next.config.mjs: ${error.message}`);
}

// 3. Verificar SEO no layout.tsx
console.log('\n🔍 3. Verificando SEO (app/layout.tsx)...');
try {
  const layoutContent = fs.readFileSync('app/layout.tsx', 'utf8');
  
  const seoChecks = {
    hasMetadata: layoutContent.includes('export const metadata'),
    hasTitle: layoutContent.includes('title:'),
    hasDescription: layoutContent.includes('description:'),
    hasKeywords: layoutContent.includes('keywords:'),
    hasOpenGraph: layoutContent.includes('openGraph:'),
    hasTwitterCard: layoutContent.includes('twitter:'),
    hasRobots: layoutContent.includes('robots:'),
    hasJsonLd: layoutContent.includes('application/ld+json'),
    hasCanonical: layoutContent.includes('canonical:'),
    hasLang: layoutContent.includes('lang="pt-BR"')
  };
  
  report.seo = seoChecks;
  
  const seoScore = Object.values(seoChecks).filter(Boolean).length;
  console.log(`✅ Score SEO: ${seoScore}/10`);
  console.log(`   ${seoChecks.hasTitle ? '✅' : '❌'} Title`);
  console.log(`   ${seoChecks.hasDescription ? '✅' : '❌'} Description`);
  console.log(`   ${seoChecks.hasKeywords ? '✅' : '❌'} Keywords`);
  console.log(`   ${seoChecks.hasOpenGraph ? '✅' : '❌'} Open Graph`);
  console.log(`   ${seoChecks.hasTwitterCard ? '✅' : '❌'} Twitter Card`);
  console.log(`   ${seoChecks.hasRobots ? '✅' : '❌'} Robots`);
  console.log(`   ${seoChecks.hasJsonLd ? '✅' : '❌'} JSON-LD`);
  console.log(`   ${seoChecks.hasCanonical ? '✅' : '❌'} Canonical`);
  console.log(`   ${seoChecks.hasLang ? '✅' : '❌'} Lang pt-BR`);
  
  if (seoScore < 8) {
    report.recommendations.push('Melhorar configuração de SEO no layout.tsx');
  }
} catch (error) {
  report.issues.push(`❌ Erro ao verificar SEO: ${error.message}`);
}

// 4. Verificar Headers de Segurança
console.log('\n🔒 4. Verificando Headers de Segurança...');
try {
  const configContent = fs.readFileSync('next.config.mjs', 'utf8');
  
  const securityHeaders = {
    xFrameOptions: configContent.includes('X-Frame-Options'),
    xContentTypeOptions: configContent.includes('X-Content-Type-Options'),
    referrerPolicy: configContent.includes('Referrer-Policy'),
    contentSecurityPolicy: configContent.includes('Content-Security-Policy'),
    permissionsPolicy: configContent.includes('Permissions-Policy'),
    xDnsPrefetch: configContent.includes('X-DNS-Prefetch-Control')
  };
  
  report.security = securityHeaders;
  
  const securityScore = Object.values(securityHeaders).filter(Boolean).length;
  console.log(`✅ Score Segurança: ${securityScore}/6`);
  console.log(`   ${securityHeaders.xFrameOptions ? '✅' : '❌'} X-Frame-Options`);
  console.log(`   ${securityHeaders.xContentTypeOptions ? '✅' : '❌'} X-Content-Type-Options`);
  console.log(`   ${securityHeaders.referrerPolicy ? '✅' : '❌'} Referrer-Policy`);
  console.log(`   ${securityHeaders.contentSecurityPolicy ? '✅' : '❌'} Content-Security-Policy`);
  console.log(`   ${securityHeaders.permissionsPolicy ? '✅' : '❌'} Permissions-Policy`);
  console.log(`   ${securityHeaders.xDnsPrefetch ? '✅' : '❌'} X-DNS-Prefetch-Control`);
  
  if (securityScore < 5) {
    report.recommendations.push('Adicionar mais headers de segurança');
  }
} catch (error) {
  report.issues.push(`❌ Erro ao verificar segurança: ${error.message}`);
}

// 5. Verificar estrutura de arquivos
console.log('\n📁 5. Verificando Estrutura de Arquivos...');
const requiredFiles = [
  'app/layout.tsx',
  'next.config.mjs',
  'package.json',
  'tsconfig.json',
  'tailwind.config.ts',
  'lib/db.ts',
  'lib/redis.ts',
  'lib/ratelimit.ts'
];

const missingFiles = [];
requiredFiles.forEach(file => {
  if (!fs.existsSync(file)) {
    missingFiles.push(file);
  }
});

if (missingFiles.length > 0) {
  report.issues.push(`⚠️  Arquivos faltando: ${missingFiles.join(', ')}`);
  console.log(`❌ Arquivos faltando: ${missingFiles.length}`);
} else {
  console.log('✅ Todos os arquivos essenciais presentes');
}

// 6. Verificar .env.local
console.log('\n🔐 6. Verificando Variáveis de Ambiente...');
const envLocalExists = fs.existsSync('.env.local');
const envExampleExists = fs.existsSync('.env.example');

if (envLocalExists) {
  console.log('✅ .env.local encontrado');
  const envContent = fs.readFileSync('.env.local', 'utf8');
  const requiredVars = ['MONGODB_URI', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'];
  const missingVars = requiredVars.filter(v => !envContent.includes(v));
  
  if (missingVars.length > 0) {
    report.issues.push(`⚠️  Variáveis faltando no .env.local: ${missingVars.join(', ')}`);
    console.log(`⚠️  Variáveis faltando: ${missingVars.join(', ')}`);
  } else {
    console.log('✅ Todas as variáveis essenciais configuradas');
  }
} else {
  report.issues.push('⚠️  .env.local não encontrado. Execute: npm run setup:env');
  console.log('⚠️  .env.local não encontrado');
}

// 7. Verificar otimizações
console.log('\n⚡ 7. Verificando Otimizações...');
try {
  const configContent = fs.readFileSync('next.config.mjs', 'utf8');
  const layoutContent = fs.readFileSync('app/layout.tsx', 'utf8');
  
  const optimizations = {
    imageFormats: configContent.includes('image/avif') && configContent.includes('image/webp'),
    preloadFonts: layoutContent.includes('preload'),
    preconnect: layoutContent.includes('preconnect'),
    removeConsole: configContent.includes('removeConsole'),
    optimizeCss: configContent.includes('optimizeCss: true'),
    optimizeImports: configContent.includes('optimizePackageImports')
  };
  
  report.performance = optimizations;
  
  const optScore = Object.values(optimizations).filter(Boolean).length;
  console.log(`✅ Score Otimizações: ${optScore}/6`);
  console.log(`   ${optimizations.imageFormats ? '✅' : '❌'} Formatos de imagem (AVIF/WebP)`);
  console.log(`   ${optimizations.preloadFonts ? '✅' : '❌'} Preload de fontes`);
  console.log(`   ${optimizations.preconnect ? '✅' : '❌'} Preconnect`);
  console.log(`   ${optimizations.removeConsole ? '✅' : '❌'} Remove console (prod)`);
  console.log(`   ${optimizations.optimizeCss ? '✅' : '❌'} Otimização CSS`);
  console.log(`   ${optimizations.optimizeImports ? '✅' : '❌'} Otimização de imports`);
} catch (error) {
  report.issues.push(`❌ Erro ao verificar otimizações: ${error.message}`);
}

// 8. Tentar executar build (se node_modules existir)
if (fs.existsSync('node_modules')) {
  console.log('\n🏗️  8. Executando Build de Teste...');
  try {
    console.log('   Executando: npm run build');
    const buildOutput = execSync('npm run build', { 
      encoding: 'utf8',
      stdio: 'pipe',
      timeout: 120000 // 2 minutos
    });
    
    // Verificar se .next existe
    if (fs.existsSync('.next')) {
      console.log('✅ Build concluído com sucesso');
      report.build = { success: true };
      
      // Verificar tamanho do .next
      const nextDir = '.next';
      const getDirSize = (dir) => {
        let size = 0;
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
        return size;
      };
      
      const buildSize = getDirSize(nextDir);
      const buildSizeMB = (buildSize / 1024 / 1024).toFixed(2);
      report.bundle.size = `${buildSizeMB} MB`;
      console.log(`   Tamanho do build: ${buildSizeMB} MB`);
      
      if (buildSize > 50 * 1024 * 1024) { // > 50MB
        report.recommendations.push('Build muito grande (>50MB). Considere otimizar assets');
      }
    }
  } catch (error) {
    console.log('❌ Erro no build:');
    console.log(`   ${error.message.split('\n')[0]}`);
    report.build = { success: false, error: error.message };
    report.issues.push('❌ Build falhou. Verifique os erros acima');
  }
} else {
  console.log('⚠️  Pulando build (node_modules não encontrado)');
  report.build = { skipped: true };
}

// Gerar relatório final
console.log('\n' + '='.repeat(70));
console.log('📊 RELATÓRIO FINAL\n');

const totalIssues = report.issues.length;
const totalRecommendations = report.recommendations.length;

if (totalIssues === 0) {
  console.log('✅ Nenhum problema crítico encontrado!');
} else {
  console.log(`⚠️  ${totalIssues} problema(s) encontrado(s):`);
  report.issues.forEach(issue => console.log(`   ${issue}`));
}

if (totalRecommendations > 0) {
  console.log(`\n💡 ${totalRecommendations} recomendação(ões):`);
  report.recommendations.forEach(rec => console.log(`   • ${rec}`));
}

// Salvar relatório em JSON
const reportPath = 'audit-report.json';
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
console.log(`\n📄 Relatório completo salvo em: ${reportPath}`);

console.log('\n' + '='.repeat(70));
console.log('✅ Auditoria concluída!\n');

