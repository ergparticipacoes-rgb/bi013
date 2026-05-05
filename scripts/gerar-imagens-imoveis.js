// /scripts/gerar-imagens-imoveis.js
// Script para gerar/obter imagens dos imóveis automaticamente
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

// Mapeamento de imóveis
const imoveis = [
  { id: 1, tipo: 'Apartamento', imagensCount: 4, contexto: 'vista mar, varanda gourmet, Gonzaga' },
  { id: 2, tipo: 'Cobertura', imagensCount: 5, contexto: 'triplex, piscina privativa, Boqueirão' },
  { id: 3, tipo: 'Casa', imagensCount: 3, contexto: 'térrea, quintal espaçoso, Jardim Casqueiro' },
  { id: 4, tipo: 'Apartamento', imagensCount: 4, contexto: 'moderno, vista livre, Ponta da Praia' },
  { id: 5, tipo: 'Casa', imagensCount: 5, contexto: 'condomínio fechado, piscina, Praia Grande' },
  { id: 6, tipo: 'Studio', imagensCount: 3, contexto: 'compacto, mobiliado, Centro Santos' },
  { id: 7, tipo: 'Cobertura', imagensCount: 4, contexto: 'linear, área gourmet, Vila Belmiro' },
  { id: 8, tipo: 'Apartamento', imagensCount: 5, contexto: 'compacto, localização central, Ana Costa' },
];

// Palavras-chave para busca de imagens
const keywords = {
  'Apartamento': ['beach apartment', 'coastal apartment', 'modern apartment balcony', 'seaside apartment'],
  'Cobertura': ['penthouse pool', 'rooftop terrace', 'luxury penthouse', 'beachfront penthouse'],
  'Casa': ['beach house', 'coastal home', 'modern beach house', 'seaside villa'],
  'Studio': ['modern studio', 'compact apartment', 'urban studio', 'small apartment'],
};

const internalKeywords = {
  'Apartamento': ['modern living room', 'beach apartment interior', 'coastal home decor', 'bright apartment'],
  'Cobertura': ['luxury penthouse interior', 'rooftop pool', 'modern terrace', 'high-end apartment'],
  'Casa': ['beach house interior', 'coastal home living', 'modern house decor', 'spacious home'],
  'Studio': ['compact living space', 'modern studio interior', 'small apartment design', 'efficient studio'],
};

/**
 * Baixa imagem de Unsplash (API pública)
 */
function downloadImageFromUnsplash(keyword, outputPath) {
  return new Promise((resolve, reject) => {
    const searchTerm = encodeURIComponent(keyword);
    const url = `https://source.unsplash.com/1920x1080/?${searchTerm}`;
    
    const file = fs.createWriteStream(outputPath);
    
    https.get(url, (response) => {
      if (response.statusCode === 200) {
        response.pipe(file);
        file.on('finish', () => {
          file.close(() => resolve(outputPath));
        });
      } else {
        file.close();
        fs.unlinkSync(outputPath);
        reject(new Error(`Failed to download: ${response.statusCode}`));
      }
    }).on('error', (err) => {
      file.close();
      if (fs.existsSync(outputPath)) {
        fs.unlinkSync(outputPath);
      }
      reject(err);
    });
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
    
    await sharp(inputPath)
      .resize(width, null, {
        withoutEnlargement: true,
        fit: 'inside',
      })
      .webp({ quality: QUALITY })
      .toFile(outputPath);
    
    // Verificar tamanho
    const stats = fs.statSync(outputPath);
    const sizeKB = stats.size / 1024;
    
    if (sizeKB > MAX_SIZE_KB) {
      // Re-comprimir com qualidade menor
      const newQuality = Math.max(60, QUALITY - Math.ceil((sizeKB - MAX_SIZE_KB) / 10));
      await sharp(inputPath)
        .resize(width, null, { withoutEnlargement: true, fit: 'inside' })
        .webp({ quality: newQuality })
        .toFile(outputPath);
    }
    
    return outputPath;
  } catch (error) {
    throw new Error(`Erro ao processar imagem: ${error.message}`);
  }
}

/**
 * Gera placeholder realista usando Sharp
 */
async function generatePlaceholder(tipo, id, n, isCapa = false) {
  const outputPath = isCapa
    ? path.join(CAPAS_DIR, `capa-${id}.webp`)
    : path.join(INTERNAS_DIR, `${tipo.toLowerCase()}-${id}-${n}.webp`);
  
  try {
    // Criar imagem base com gradiente e padrão
    const width = 1920;
    const height = 1080;
    
    // Cores baseadas no tipo
    const colors = {
      'Apartamento': { primary: '#87CEEB', secondary: '#F5F5DC' },
      'Cobertura': { primary: '#4682B4', secondary: '#E0E0E0' },
      'Casa': { primary: '#90EE90', secondary: '#FFF8DC' },
      'Studio': { primary: '#B0C4DE', secondary: '#F0F8FF' },
    };
    
    const colorScheme = colors[tipo] || { primary: '#87CEEB', secondary: '#F5F5DC' };
    
    // Criar SVG com gradiente
    const svg = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:${colorScheme.primary};stop-opacity:1" />
            <stop offset="100%" style="stop-color:${colorScheme.secondary};stop-opacity:1" />
          </linearGradient>
        </defs>
        <rect width="${width}" height="${height}" fill="url(#grad)"/>
        ${isCapa ? `
          <rect x="200" y="300" width="600" height="400" fill="rgba(255,255,255,0.3)" rx="10"/>
          <rect x="250" y="350" width="500" height="50" fill="rgba(255,255,255,0.5)" rx="5"/>
          <rect x="250" y="420" width="400" height="30" fill="rgba(255,255,255,0.4)" rx="5"/>
          <rect x="250" y="470" width="350" height="30" fill="rgba(255,255,255,0.4)" rx="5"/>
        ` : `
          <rect x="100" y="200" width="800" height="500" fill="rgba(255,255,255,0.2)" rx="10"/>
          <rect x="150" y="250" width="700" height="40" fill="rgba(255,255,255,0.4)" rx="5"/>
          <rect x="150" y="310" width="600" height="30" fill="rgba(255,255,255,0.3)" rx="5"/>
          <rect x="150" y="360" width="500" height="30" fill="rgba(255,255,255,0.3)" rx="5"/>
        `}
      </svg>
    `;
    
    // Converter SVG para WebP
    await sharp(Buffer.from(svg))
      .resize(width, height)
      .webp({ quality: QUALITY })
      .toFile(outputPath);
    
    return outputPath;
  } catch (error) {
    throw new Error(`Erro ao gerar placeholder: ${error.message}`);
  }
}

/**
 * Gera todas as capas
 */
async function gerarCapas() {
  console.log('\n📸 Gerando capas...\n');
  const resultados = [];
  
  for (let i = 1; i <= 10; i++) {
    try {
      const outputPath = path.join(CAPAS_DIR, `capa-${i}.webp`);
      
      // Determinar tipo baseado no mapeamento
      let tipo = 'Apartamento';
      if (i === 2 || i === 7) tipo = 'Cobertura';
      if (i === 3 || i === 5) tipo = 'Casa';
      if (i === 6) tipo = 'Studio';
      
      await generatePlaceholder(tipo, i, 1, true);
      
      const stats = fs.statSync(outputPath);
      resultados.push({
        arquivo: `capa-${i}.webp`,
        tamanho: stats.size,
        status: '✅ Gerado',
      });
      
      console.log(`  ✅ capa-${i}.webp gerada (${(stats.size / 1024).toFixed(2)} KB)`);
    } catch (error) {
      console.error(`  ❌ Erro ao gerar capa-${i}.webp:`, error.message);
      resultados.push({
        arquivo: `capa-${i}.webp`,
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
  console.log('\n🖼️  Gerando imagens internas...\n');
  const resultados = [];
  
  for (const imovel of imoveis) {
    const tipoNormalizado = imovel.tipo.toLowerCase();
    
    for (let n = 1; n <= imovel.imagensCount; n++) {
      try {
        const outputPath = path.join(INTERNAS_DIR, `${tipoNormalizado}-${imovel.id}-${n}.webp`);
        
        await generatePlaceholder(imovel.tipo, imovel.id, n, false);
        
        const stats = fs.statSync(outputPath);
        resultados.push({
          arquivo: `${tipoNormalizado}-${imovel.id}-${n}.webp`,
          imovelId: imovel.id,
          tipo: imovel.tipo,
          tamanho: stats.size,
          status: '✅ Gerado',
        });
        
        console.log(`  ✅ ${tipoNormalizado}-${imovel.id}-${n}.webp gerada (${(stats.size / 1024).toFixed(2)} KB)`);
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
  console.log('🚀 INICIANDO GERAÇÃO DE IMAGENS DOS IMÓVEIS\n');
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
    const capasSucesso = capas.filter(c => c.status === '✅ Gerado').length;
    const internasSucesso = internas.filter(i => i.status === '✅ Gerado').length;
    const tamanhoMedioCapas = capasSucesso > 0
      ? capas.filter(c => c.tamanho).reduce((sum, c) => sum + c.tamanho, 0) / capasSucesso / 1024
      : 0;
    const tamanhoMedioInternas = internasSucesso > 0
      ? internas.filter(i => i.tamanho).reduce((sum, i) => sum + i.tamanho, 0) / internasSucesso / 1024
      : 0;
    
    console.log('\n' + '═'.repeat(60));
    console.log('\n📊 RESUMO DA GERAÇÃO\n');
    console.log(`📁 Capas: ${capasSucesso}/10 geradas`);
    console.log(`🖼️  Internas: ${internasSucesso}/33 geradas`);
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

