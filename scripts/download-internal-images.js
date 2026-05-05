// scripts/download-internal-images.js
// Script para baixar imagens internas do Unsplash para o imóvel ID 1

const fs = require('fs');
const path = require('path');
const https = require('https');

// URLs do Unsplash para interiores de casas em Santos/litoral SP
const unsplashUrls = [
  'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1600&auto=format',
  'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=1600&auto=format',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1600&auto=format',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1600&auto=format',
  'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=1600&auto=format',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600&auto=format',
  'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=1600&auto=format'
];

const outputDir = path.join(__dirname, '..', 'public', 'img', 'internas');

// Criar diretório se não existir
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
  console.log('✅ Diretório criado:', outputDir);
}

function downloadImage(url, filename) {
  return new Promise((resolve, reject) => {
    const filePath = path.join(outputDir, filename);
    const file = fs.createWriteStream(filePath);
    
    https.get(url, (response) => {
      if (response.statusCode === 200) {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`✅ Baixado: ${filename}`);
          resolve(filePath);
        });
      } else if (response.statusCode === 301 || response.statusCode === 302) {
        // Redirecionamento
        file.close();
        fs.unlinkSync(filePath);
        downloadImage(response.headers.location, filename).then(resolve).catch(reject);
      } else {
        file.close();
        fs.unlinkSync(filePath);
        reject(new Error(`Falha ao baixar ${filename}: ${response.statusCode}`));
      }
    }).on('error', (err) => {
      file.close();
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      reject(err);
    });
  });
}

async function downloadAllImages() {
  console.log('📥 Iniciando download de imagens internas para imóvel ID 1...\n');
  
  const promises = unsplashUrls.map((url, index) => {
    const filename = `santos-1-${index + 1}.jpg`;
    return downloadImage(url, filename).catch(err => {
      console.error(`❌ Erro ao baixar ${filename}:`, err.message);
      return null;
    });
  });
  
  const results = await Promise.all(promises);
  const successCount = results.filter(r => r !== null).length;
  
  console.log(`\n✅ Download concluído: ${successCount}/${unsplashUrls.length} imagens baixadas`);
  console.log('📝 Próximo passo: Execute o script de compressão para converter para .webp');
}

downloadAllImages().catch(console.error);

