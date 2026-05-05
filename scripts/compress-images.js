// scripts/compress-images.js
// Script para comprimir imagens para .webp usando sharp

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'public', 'img', 'internas');

if (!fs.existsSync(dir)) {
  console.error('❌ Diretório não encontrado:', dir);
  process.exit(1);
}

const logFile = path.join(__dirname, '..', 'logs', 'v704', 'compression.log');
const logStream = fs.createWriteStream(logFile, { flags: 'a' });

function log(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  console.log(message);
  logStream.write(logMessage);
}

log('🔧 Iniciando compressão de imagens...\n');

const files = fs.readdirSync(dir);
const imageFiles = files.filter(file => /\.(jpg|jpeg|png)$/i.test(file));

if (imageFiles.length === 0) {
  log('⚠️  Nenhuma imagem encontrada para comprimir');
  logStream.end();
  process.exit(0);
}

let processed = 0;
let errors = 0;
const totalSize = { before: 0, after: 0 };

async function compressImage(file) {
  const input = path.join(dir, file);
  const output = path.join(dir, file.replace(/\.(jpg|jpeg|png)$/i, '.webp'));
  
  try {
    // Obter tamanho original
    const stats = fs.statSync(input);
    totalSize.before += stats.size;
    
    // Comprimir imagem
    await sharp(input)
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile(output);
    
    // Obter tamanho comprimido
    const outputStats = fs.statSync(output);
    totalSize.after += outputStats.size;
    
    const reduction = ((1 - outputStats.size / stats.size) * 100).toFixed(1);
    log(`✅ ${file} → ${path.basename(output)} (${(stats.size / 1024).toFixed(1)}KB → ${(outputStats.size / 1024).toFixed(1)}KB, -${reduction}%)`);
    
    // Remover arquivo original após compressão bem-sucedida
    fs.unlinkSync(input);
    log(`🗑️  Removido arquivo original: ${file}`);
    
    processed++;
  } catch (err) {
    errors++;
    log(`❌ Erro ao comprimir ${file}: ${err.message}`);
  }
}

async function processAllImages() {
  log(`📁 Encontradas ${imageFiles.length} imagens para comprimir\n`);
  
  for (const file of imageFiles) {
    await compressImage(file);
  }
  
  log('\n📊 RESUMO DA COMPRESSÃO:');
  log(`✅ Imagens processadas: ${processed}`);
  log(`❌ Erros: ${errors}`);
  log(`📦 Tamanho total antes: ${(totalSize.before / 1024 / 1024).toFixed(2)} MB`);
  log(`📦 Tamanho total depois: ${(totalSize.after / 1024 / 1024).toFixed(2)} MB`);
  log(`💾 Economia: ${((1 - totalSize.after / totalSize.before) * 100).toFixed(1)}%`);
  
  logStream.end();
}

processAllImages().catch(err => {
  log(`❌ Erro fatal: ${err.message}`);
  logStream.end();
  process.exit(1);
});

