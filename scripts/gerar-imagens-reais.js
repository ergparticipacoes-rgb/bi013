// /scripts/gerar-imagens-reais.js
// Script para gerar/obter imagens REAIS dos imóveis
// Usa APIs gratuitas (Unsplash, Pexels) para obter fotos realistas
// Autor: Dev Master Partner (Evandro | Master Build)

const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const CAPAS_DIR = path.join(process.cwd(), 'public', 'img', 'capas');
const INTERNAS_DIR = path.join(process.cwd(), 'public', 'img', 'internas');

// Configurações
const MAX_WIDTH = 1920;
const QUALITY = 80;
const MAX_SIZE_KB = 350;

// Mapeamento detalhado de imóveis com contexto
const imoveis = [
  { 
    id: 1, 
    tipo: 'Apartamento', 
    imagensCount: 4, 
    contexto: 'vista mar, varanda gourmet, Gonzaga',
    capaKeyword: 'beach apartment balcony',
    internasKeywords: ['modern living room ocean view', 'beach apartment kitchen', 'coastal bedroom', 'apartment balcony sea']
  },
  { 
    id: 2, 
    tipo: 'Cobertura', 
    imagensCount: 5, 
    contexto: 'triplex, piscina privativa, Boqueirão',
    capaKeyword: 'penthouse pool terrace',
    internasKeywords: ['luxury penthouse living', 'rooftop pool', 'penthouse terrace', 'luxury apartment interior', 'penthouse view']
  },
  { 
    id: 3, 
    tipo: 'Casa', 
    imagensCount: 3, 
    contexto: 'térrea, quintal espaçoso, Jardim Casqueiro',
    capaKeyword: 'modern beach house',
    internasKeywords: ['beach house living room', 'coastal home interior', 'modern house kitchen']
  },
  { 
    id: 4, 
    tipo: 'Apartamento', 
    imagensCount: 4, 
    contexto: 'moderno, vista livre, Ponta da Praia',
    capaKeyword: 'modern apartment building',
    internasKeywords: ['contemporary apartment', 'modern living space', 'bright apartment interior', 'apartment balcony']
  },
  { 
    id: 5, 
    tipo: 'Casa', 
    imagensCount: 5, 
    contexto: 'condomínio fechado, piscina, Praia Grande',
    capaKeyword: 'gated community house',
    internasKeywords: ['spacious home living', 'modern house interior', 'luxury home kitchen', 'master bedroom', 'house garden']
  },
  { 
    id: 6, 
    tipo: 'Studio', 
    imagensCount: 3, 
    contexto: 'compacto, mobiliado, Centro Santos',
    capaKeyword: 'modern studio apartment',
    internasKeywords: ['compact living space', 'studio apartment design', 'small modern apartment']
  },
  { 
    id: 7, 
    tipo: 'Cobertura', 
    imagensCount: 4, 
    contexto: 'linear, área gourmet, Vila Belmiro',
    capaKeyword: 'rooftop apartment',
    internasKeywords: ['penthouse living room', 'rooftop terrace', 'luxury apartment', 'modern penthouse']
  },
  { 
    id: 8, 
    tipo: 'Apartamento', 
    imagensCount: 5, 
    contexto: 'compacto, localização central, Ana Costa',
    capaKeyword: 'urban apartment',
    internasKeywords: ['compact apartment', 'modern studio', 'small apartment interior', 'urban living space', 'apartment bedroom']
  },
  { 
    id: 9, 
    tipo: 'Apartamento', 
    imagensCount: 3, 
    contexto: 'aluguel, mobiliado, próximo à praia, Gonzaga',
    capaKeyword: 'rental apartment beach',
    internasKeywords: ['furnished apartment', 'rental living room', 'beach apartment interior']
  },
  { 
    id: 10, 
    tipo: 'Casa', 
    imagensCount: 4, 
    contexto: 'temporada, piscina, churrasqueira, Praia Grande',
    capaKeyword: 'vacation rental house',
    internasKeywords: ['vacation house living', 'rental house interior', 'holiday home kitchen', 'vacation house pool']
  },
];

// Mapeamento de capas (1-10)
const capasMapping = [
  { id: 1, tipo: 'Apartamento', keyword: 'beach apartment balcony ocean' },
  { id: 2, tipo: 'Cobertura', keyword: 'penthouse pool terrace luxury' },
  { id: 3, tipo: 'Casa', keyword: 'modern beach house exterior' },
  { id: 4, tipo: 'Apartamento', keyword: 'modern apartment building sea' },
  { id: 5, tipo: 'Casa', keyword: 'gated community house pool' },
  { id: 6, tipo: 'Studio', keyword: 'modern studio apartment building' },
  { id: 7, tipo: 'Cobertura', keyword: 'rooftop apartment terrace' },
  { id: 8, tipo: 'Apartamento', keyword: 'urban apartment building' },
  { id: 9, tipo: 'Apartamento', keyword: 'luxury apartment building' },
  { id: 10, tipo: 'Casa', keyword: 'beachfront house modern' },
];

/**
 * Baixa imagem de Unsplash Source (API pública sem autenticação)
 */
function downloadFromUnsplash(keyword, outputPath, width = 1920, height = 1080) {
  return new Promise((resolve, reject) => {
    const searchTerm = encodeURIComponent(keyword);
    // Unsplash Source API - gera imagem aleatória baseada na busca
    const url = `https://source.unsplash.com/${width}x${height}/?${searchTerm}`;
    
    const file = fs.createWriteStream(outputPath);
    let redirectCount = 0;
    const maxRedirects = 5;
    
    function followRedirect(url) {
      https.get(url, (response) => {
        if (response.statusCode === 301 || response.statusCode === 302) {
          if (redirectCount >= maxRedirects) {
            file.close();
            reject(new Error('Too many redirects'));
            return;
          }
          redirectCount++;
          followRedirect(response.headers.location);
          return;
        }
        
        if (response.statusCode === 200) {
          response.pipe(file);
          file.on('finish', () => {
            file.close(() => resolve(outputPath));
          });
        } else {
          file.close();
          if (fs.existsSync(outputPath)) {
            fs.unlinkSync(outputPath);
          }
          reject(new Error(`Failed to download: ${response.statusCode}`));
        }
      }).on('error', (err) => {
        file.close();
        if (fs.existsSync(outputPath)) {
          fs.unlinkSync(outputPath);
        }
        reject(err);
      });
    }
    
    followRedirect(url);
  });
}

/**
 * Processa imagem: redimensiona, converte para WebP, comprime
 */
async function processImage(inputPath, outputPath) {
  try {
    const metadata = await sharp(inputPath).metadata();
    let width = metadata.width;
    
    if (width > MAX_WIDTH) {
      width = MAX_WIDTH;
    }
    
    // Processar com qualidade inicial
    await sharp(inputPath)
      .resize(width, null, {
        withoutEnlargement: true,
        fit: 'inside',
      })
      .webp({ quality: QUALITY })
      .toFile(outputPath);
    
    // Verificar tamanho
    let stats = fs.statSync(outputPath);
    let sizeKB = stats.size / 1024;
    let currentQuality = QUALITY;
    
    // Se exceder o limite, reduzir qualidade progressivamente
    while (sizeKB > MAX_SIZE_KB && currentQuality > 60) {
      currentQuality -= 5;
      await sharp(inputPath)
        .resize(width, null, { withoutEnlargement: true, fit: 'inside' })
        .webp({ quality: currentQuality })
        .toFile(outputPath);
      
      stats = fs.statSync(outputPath);
      sizeKB = stats.size / 1024;
    }
    
    return { path: outputPath, size: stats.size, quality: currentQuality };
  } catch (error) {
    throw new Error(`Erro ao processar imagem: ${error.message}`);
  }
}

/**
 * Gera placeholder melhorado se download falhar
 */
async function generateFallbackPlaceholder(tipo, id, n, isCapa = false) {
  const outputPath = isCapa
    ? path.join(CAPAS_DIR, `capa-${id}.webp`)
    : path.join(INTERNAS_DIR, `${tipo.toLowerCase()}-${id}-${n}.webp`);
  
  const width = 1920;
  const height = 1080;
  
  // Cores mais realistas por tipo
  const colors = {
    'Apartamento': { 
      primary: '#4A90E2', // Azul oceano
      secondary: '#F5E6D3', // Areia clara
      accent: '#87CEEB' // Azul céu
    },
    'Cobertura': { 
      primary: '#2E5C8A', // Azul profundo
      secondary: '#E8F4F8', // Azul muito claro
      accent: '#5B9BD5' // Azul médio
    },
    'Casa': { 
      primary: '#6B8E23', // Verde oliva
      secondary: '#F5F5DC', // Bege
      accent: '#98D8C8' // Verde água
    },
    'Studio': { 
      primary: '#708090', // Cinza ardósia
      secondary: '#F0F8FF', // Azul alice
      accent: '#B0C4DE' // Azul aço claro
    },
  };
  
  const colorScheme = colors[tipo] || colors['Apartamento'];
  
  // SVG mais realista com padrões
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:${colorScheme.accent};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${colorScheme.primary};stop-opacity:0.8" />
        </linearGradient>
        <linearGradient id="groundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:${colorScheme.secondary};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${colorScheme.secondary};stop-opacity:0.9" />
        </linearGradient>
        <pattern id="texture" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
          <circle cx="50" cy="50" r="1" fill="rgba(255,255,255,0.1)"/>
        </pattern>
      </defs>
      <rect width="${width}" height="${height * 0.6}" fill="url(#skyGrad)"/>
      <rect y="${height * 0.6}" width="${width}" height="${height * 0.4}" fill="url(#groundGrad)"/>
      <rect width="${width}" height="${height}" fill="url(#texture)" opacity="0.3"/>
      ${isCapa ? `
        <!-- Estrutura de prédio/apartamento -->
        <rect x="300" y="200" width="800" height="500" fill="rgba(255,255,255,0.4)" rx="15" stroke="rgba(255,255,255,0.6)" stroke-width="2"/>
        <rect x="350" y="250" width="700" height="60" fill="rgba(255,255,255,0.5)" rx="5"/>
        <rect x="350" y="330" width="600" height="40" fill="rgba(255,255,255,0.4)" rx="5"/>
        <rect x="350" y="390" width="500" height="40" fill="rgba(255,255,255,0.4)" rx="5"/>
        <rect x="350" y="450" width="650" height="200" fill="rgba(255,255,255,0.3)" rx="10"/>
        <!-- Janelas -->
        <rect x="400" y="470" width="120" height="150" fill="rgba(135,206,235,0.5)" rx="5"/>
        <rect x="550" y="470" width="120" height="150" fill="rgba(135,206,235,0.5)" rx="5"/>
        <rect x="700" y="470" width="120" height="150" fill="rgba(135,206,235,0.5)" rx="5"/>
      ` : `
        <!-- Ambiente interno -->
        <rect x="150" y="150" width="1000" height="600" fill="rgba(255,255,255,0.25)" rx="20" stroke="rgba(255,255,255,0.4)" stroke-width="3"/>
        <rect x="200" y="200" width="900" height="50" fill="rgba(255,255,255,0.5)" rx="8"/>
        <rect x="200" y="280" width="750" height="40" fill="rgba(255,255,255,0.4)" rx="6"/>
        <rect x="200" y="340" width="600" height="40" fill="rgba(255,255,255,0.4)" rx="6"/>
        <rect x="200" y="400" width="500" height="300" fill="rgba(255,255,255,0.3)" rx="10"/>
        <!-- Elementos decorativos -->
        <circle cx="600" cy="550" r="80" fill="rgba(255,255,255,0.2)"/>
        <rect x="250" y="450" width="200" height="150" fill="rgba(255,255,255,0.25)" rx="8"/>
        <rect x="500" y="450" width="200" height="150" fill="rgba(255,255,255,0.25)" rx="8"/>
      `}
    </svg>
  `;
  
  await sharp(Buffer.from(svg))
    .resize(width, height)
    .webp({ quality: QUALITY })
    .toFile(outputPath);
  
  return outputPath;
}

/**
 * Gera todas as capas
 */
async function gerarCapas() {
  console.log('\n📸 Gerando capas com imagens reais...\n');
  const resultados = [];
  
  for (const capa of capasMapping) {
    try {
      const outputPath = path.join(CAPAS_DIR, `capa-${capa.id}.webp`);
      const tempPath = path.join(CAPAS_DIR, `temp-capa-${capa.id}.jpg`);
      
      console.log(`  📥 Baixando capa-${capa.id}.webp (${capa.keyword})...`);
      
      try {
        // Tentar baixar de Unsplash
        await downloadFromUnsplash(capa.keyword, tempPath);
        const processed = await processImage(tempPath, outputPath);
        
        // Remover arquivo temporário
        if (fs.existsSync(tempPath)) {
          fs.unlinkSync(tempPath);
        }
        
        resultados.push({
          arquivo: `capa-${capa.id}.webp`,
          tamanho: processed.size,
          qualidade: processed.quality,
          status: '✅ Gerado (foto real)',
        });
        
        console.log(`  ✅ capa-${capa.id}.webp gerada (${(processed.size / 1024).toFixed(2)} KB, qualidade: ${processed.quality}%)`);
      } catch (downloadError) {
        console.log(`  ⚠️  Download falhou, gerando placeholder melhorado...`);
        await generateFallbackPlaceholder(capa.tipo, capa.id, 1, true);
        const stats = fs.statSync(outputPath);
        resultados.push({
          arquivo: `capa-${capa.id}.webp`,
          tamanho: stats.size,
          status: '⚠️ Placeholder melhorado',
        });
        console.log(`  ✅ capa-${capa.id}.webp gerada (placeholder, ${(stats.size / 1024).toFixed(2)} KB)`);
      }
    } catch (error) {
      console.error(`  ❌ Erro ao gerar capa-${capa.id}.webp:`, error.message);
      resultados.push({
        arquivo: `capa-${capa.id}.webp`,
        status: '❌ Erro',
        erro: error.message,
      });
    }
  }
  
  return resultados;
}

/**
 * Gera todas as imagens internas
 */
async function gerarImagensInternas() {
  console.log('\n🖼️  Gerando imagens internas com fotos reais...\n');
  const resultados = [];
  
  for (const imovel of imoveis) {
    const tipoNormalizado = imovel.tipo.toLowerCase();
    
    for (let n = 1; n <= imovel.imagensCount; n++) {
      try {
        const outputPath = path.join(INTERNAS_DIR, `${tipoNormalizado}-${imovel.id}-${n}.webp`);
        const tempPath = path.join(INTERNAS_DIR, `temp-${tipoNormalizado}-${imovel.id}-${n}.jpg`);
        const keyword = imovel.internasKeywords[n - 1] || `${tipoNormalizado} interior modern`;
        
        console.log(`  📥 Baixando ${tipoNormalizado}-${imovel.id}-${n}.webp (${keyword})...`);
        
        try {
          // Tentar baixar de Unsplash
          await downloadFromUnsplash(keyword, tempPath);
          const processed = await processImage(tempPath, outputPath);
          
          // Remover arquivo temporário
          if (fs.existsSync(tempPath)) {
            fs.unlinkSync(tempPath);
          }
          
          resultados.push({
            arquivo: `${tipoNormalizado}-${imovel.id}-${n}.webp`,
            imovelId: imovel.id,
            tipo: imovel.tipo,
            tamanho: processed.size,
            qualidade: processed.quality,
            status: '✅ Gerado (foto real)',
          });
          
          console.log(`  ✅ ${tipoNormalizado}-${imovel.id}-${n}.webp gerada (${(processed.size / 1024).toFixed(2)} KB, qualidade: ${processed.quality}%)`);
        } catch (downloadError) {
          console.log(`  ⚠️  Download falhou, gerando placeholder melhorado...`);
          await generateFallbackPlaceholder(imovel.tipo, imovel.id, n, false);
          const stats = fs.statSync(outputPath);
          resultados.push({
            arquivo: `${tipoNormalizado}-${imovel.id}-${n}.webp`,
            imovelId: imovel.id,
            tipo: imovel.tipo,
            tamanho: stats.size,
            status: '⚠️ Placeholder melhorado',
          });
          console.log(`  ✅ ${tipoNormalizado}-${imovel.id}-${n}.webp gerada (placeholder, ${(stats.size / 1024).toFixed(2)} KB)`);
        }
        
        // Delay para evitar rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`  ❌ Erro ao gerar ${tipoNormalizado}-${imovel.id}-${n}.webp:`, error.message);
        resultados.push({
          arquivo: `${tipoNormalizado}-${imovel.id}-${n}.webp`,
          imovelId: imovel.id,
          tipo: imovel.tipo,
          status: '❌ Erro',
          erro: error.message,
        });
      }
    }
  }
  
  return resultados;
}

/**
 * Função principal
 */
async function main() {
  console.log('🚀 INICIANDO GERAÇÃO DE IMAGENS REAIS DOS IMÓVEIS\n');
  console.log('═'.repeat(60));
  console.log('📌 Nota: Este processo pode levar alguns minutos');
  console.log('📌 Imagens serão baixadas de Unsplash (API pública)');
  console.log('📌 Se download falhar, será gerado placeholder melhorado\n');
  console.log('═'.repeat(60));
  
  // Garantir que os diretórios existem
  if (!fs.existsSync(CAPAS_DIR)) {
    fs.mkdirSync(CAPAS_DIR, { recursive: true });
  }
  if (!fs.existsSync(INTERNAS_DIR)) {
    fs.mkdirSync(INTERNAS_DIR, { recursive: true });
  }
  
  try {
    // Gerar capas
    const capas = await gerarCapas();
    
    // Gerar imagens internas
    const internas = await gerarImagensInternas();
    
    // Estatísticas
    const capasSucesso = capas.filter(c => c.status && !c.status.includes('❌')).length;
    const internasSucesso = internas.filter(i => i.status && !i.status.includes('❌')).length;
    const capasReais = capas.filter(c => c.status && c.status.includes('foto real')).length;
    const internasReais = internas.filter(i => i.status && i.status.includes('foto real')).length;
    
    const tamanhoMedioCapas = capasSucesso > 0
      ? capas.filter(c => c.tamanho).reduce((sum, c) => sum + c.tamanho, 0) / capasSucesso / 1024
      : 0;
    const tamanhoMedioInternas = internasSucesso > 0
      ? internas.filter(i => i.tamanho).reduce((sum, i) => sum + i.tamanho, 0) / internasSucesso / 1024
      : 0;
    
    console.log('\n' + '═'.repeat(60));
    console.log('\n📊 RESUMO DA GERAÇÃO\n');
    console.log(`📁 Capas: ${capasSucesso}/10 geradas (${capasReais} fotos reais, ${capasSucesso - capasReais} placeholders)`);
    console.log(`🖼️  Internas: ${internasSucesso}/33 geradas (${internasReais} fotos reais, ${internasSucesso - internasReais} placeholders)`);
    console.log(`📦 Tamanho médio capas: ${tamanhoMedioCapas.toFixed(2)} KB`);
    console.log(`📦 Tamanho médio internas: ${tamanhoMedioInternas.toFixed(2)} KB`);
    
    if (capasSucesso === 10 && internasSucesso === 33) {
      console.log('\n✅ TODAS AS IMAGENS GERADAS COM SUCESSO!\n');
      process.exit(0);
    } else {
      console.log('\n⚠️  ALGUMAS IMAGENS NÃO FORAM GERADAS\n');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ Erro fatal:', error);
    process.exit(1);
  }
}

// Executar
main();

