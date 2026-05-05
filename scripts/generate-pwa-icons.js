const fs = require('fs');
const path = require('path');

// Cores do branding 013
const COLORS = {
  background: '#0D3B66', // Azul petróleo
  accent: '#C7A465',      // Dourado
};

// Tamanhos dos ícones (conforme manifest.json e padrões PWA)
const SIZES = [72, 96, 128, 144, 152, 192, 256, 384, 512];

// Função para criar SVG do ícone
function createIconSVG(size) {
  const padding = size * 0.1; // 10% de padding
  const center = size / 2;
  const iconSize = size - (padding * 2);
  const houseSize = iconSize * 0.6;
  const searchSize = iconSize * 0.4;
  
  // Posição da casa (centro)
  const houseX = center;
  const houseY = center - iconSize * 0.05;
  
  // Posição da lupa (ligeiramente deslocada para direita e baixo)
  const searchX = center + iconSize * 0.15;
  const searchY = center + iconSize * 0.15;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <!-- Fundo arredondado -->
  <rect width="${size}" height="${size}" rx="${size * 0.066}" fill="${COLORS.background}"/>
  
  <!-- Casa (ícone principal) -->
  <g transform="translate(${houseX - houseSize/2}, ${houseY - houseSize/2})">
    <path 
      d="M ${houseSize * 0.5} ${houseSize * 0.1} 
         L ${houseSize * 0.9} ${houseSize * 0.4} 
         L ${houseSize * 0.9} ${houseSize * 0.85} 
         L ${houseSize * 0.1} ${houseSize * 0.85} 
         L ${houseSize * 0.1} ${houseSize * 0.4} 
         Z" 
      fill="${COLORS.accent}"
      stroke="${COLORS.accent}"
      stroke-width="${houseSize * 0.02}"
    />
    <!-- Telhado -->
    <path 
      d="M ${houseSize * 0.1} ${houseSize * 0.4} 
         L ${houseSize * 0.5} ${houseSize * 0.1} 
         L ${houseSize * 0.9} ${houseSize * 0.4}" 
      fill="none"
      stroke="${COLORS.accent}"
      stroke-width="${houseSize * 0.025}"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <!-- Porta -->
    <rect 
      x="${houseSize * 0.35}" 
      y="${houseSize * 0.55}" 
      width="${houseSize * 0.3}" 
      height="${houseSize * 0.3}" 
      rx="${houseSize * 0.02}"
      fill="${COLORS.background}"
    />
  </g>
  
  <!-- Lupa (ícone secundário, sobreposto) -->
  <g transform="translate(${searchX - searchSize/2}, ${searchY - searchSize/2})">
    <circle 
      cx="${searchSize * 0.5}" 
      cy="${searchSize * 0.5}" 
      r="${searchSize * 0.25}" 
      fill="none"
      stroke="#FFFFFF"
      stroke-width="${searchSize * 0.08}"
      stroke-linecap="round"
    />
    <line 
      x1="${searchSize * 0.7}" 
      y1="${searchSize * 0.7}" 
      x2="${searchSize * 0.9}" 
      y2="${searchSize * 0.9}" 
      stroke="#FFFFFF"
      stroke-width="${searchSize * 0.08}"
      stroke-linecap="round"
    />
  </g>
</svg>`;
}

// Função para converter SVG para PNG usando sharp (se disponível) ou salvar como SVG
async function generateIcon(size) {
  const svg = createIconSVG(size);
  const iconsDir = path.join(process.cwd(), 'public', 'icons');
  
  // Criar diretório se não existir
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }
  
  const filename = `icon-${size}x${size}.png`;
  const filepath = path.join(iconsDir, filename);
  
  // Tentar usar sharp se disponível
  try {
    const sharp = require('sharp');
    const svgBuffer = Buffer.from(svg);
    
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(filepath);
    
    const stats = fs.statSync(filepath);
    return {
      filename,
      size: size,
      fileSize: (stats.size / 1024).toFixed(2),
      path: filepath
    };
  } catch (error) {
    // Se sharp não estiver disponível, salvar como SVG temporário
    // e instruir o usuário a instalar sharp
    if (error.code === 'MODULE_NOT_FOUND') {
      console.warn(`⚠️  Sharp não encontrado. Instalando dependência...`);
      console.warn(`   Execute: npm install --save-dev sharp`);
      throw new Error('SHARP_NOT_FOUND');
    }
    throw error;
  }
}

// Função principal
async function main() {
  console.log('🎨 Gerando ícones PWA para Busca Imóveis 013...\n');
  
  try {
    const results = [];
    
    for (const size of SIZES) {
      console.log(`📦 Gerando icon-${size}x${size}.png...`);
      const result = await generateIcon(size);
      results.push(result);
      console.log(`   ✅ Criado: ${result.filename} (${result.fileSize} KB)\n`);
    }
    
    console.log('✅ Todos os ícones foram gerados com sucesso!\n');
    console.log('📊 Resumo:');
    console.log('─'.repeat(50));
    results.forEach(r => {
      console.log(`   ${r.filename.padEnd(20)} ${r.fileSize.padStart(8)} KB`);
    });
    console.log('─'.repeat(50));
    console.log(`\n✨ Total: ${results.length} ícones gerados em /public/icons/\n`);
    
    // Validar manifest.json
    console.log('🔍 Validando manifest.json...');
    const manifestPath = path.join(process.cwd(), 'public', 'manifest.json');
    if (fs.existsSync(manifestPath)) {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const iconSizes = manifest.icons?.map(icon => icon.sizes) || [];
      console.log(`   ✅ Manifest encontrado com ${manifest.icons?.length || 0} ícones configurados`);
      console.log(`   📋 Tamanhos no manifest: ${iconSizes.join(', ')}\n`);
    } else {
      console.warn('   ⚠️  manifest.json não encontrado\n');
    }
    
    console.log('🎉 Processo concluído! Os ícones estão prontos para uso no PWA.\n');
    
  } catch (error) {
    if (error.message === 'SHARP_NOT_FOUND') {
      console.error('\n❌ Erro: Sharp não está instalado.');
      console.error('\n📦 Para instalar, execute:');
      console.error('   npm install --save-dev sharp\n');
      console.error('💡 Alternativa: Use um gerador online de ícones PWA ou instale sharp manualmente.\n');
      process.exit(1);
    } else {
      console.error('\n❌ Erro ao gerar ícones:', error.message);
      console.error(error);
      process.exit(1);
    }
  }
}

// Executar
if (require.main === module) {
  main();
}

module.exports = { generateIcon, createIconSVG };

