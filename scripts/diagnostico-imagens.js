// Script de diagnóstico completo de imagens
const fs = require('fs');
const path = require('path');

const CAPAS_DIR = path.join(process.cwd(), 'public', 'img', 'capas');
const INTERNAS_DIR = path.join(process.cwd(), 'public', 'img', 'internas');

console.log('\n🔍 DIAGNÓSTICO COMPLETO DE IMAGENS\n');
console.log('═'.repeat(60));

// Verificar diretórios
console.log('\n📁 Verificando diretórios:');
console.log(`  Capas: ${CAPAS_DIR}`);
console.log(`  Existe: ${fs.existsSync(CAPAS_DIR) ? '✅' : '❌'}`);
console.log(`  Internas: ${INTERNAS_DIR}`);
console.log(`  Existe: ${fs.existsSync(INTERNAS_DIR) ? '✅' : '❌'}`);

// Listar todas as capas
console.log('\n📸 Capas encontradas:');
if (fs.existsSync(CAPAS_DIR)) {
  const capas = fs.readdirSync(CAPAS_DIR).filter(f => f.endsWith('.webp'));
  capas.sort().forEach(capa => {
    const fullPath = path.join(CAPAS_DIR, capa);
    const stats = fs.statSync(fullPath);
    const publicPath = `/img/capas/${capa}`;
    console.log(`  ✅ ${capa} (${(stats.size / 1024).toFixed(2)} KB) → ${publicPath}`);
  });
  console.log(`  Total: ${capas.length} capas`);
} else {
  console.log('  ❌ Diretório não existe!');
}

// Listar todas as internas
console.log('\n🖼️  Imagens internas encontradas:');
if (fs.existsSync(INTERNAS_DIR)) {
  const internas = fs.readdirSync(INTERNAS_DIR).filter(f => f.endsWith('.webp'));
  internas.sort().forEach(interna => {
    const fullPath = path.join(INTERNAS_DIR, interna);
    const stats = fs.statSync(fullPath);
    const publicPath = `/img/internas/${interna}`;
    console.log(`  ✅ ${interna} (${(stats.size / 1024).toFixed(2)} KB) → ${publicPath}`);
  });
  console.log(`  Total: ${internas.length} imagens internas`);
} else {
  console.log('  ❌ Diretório não existe!');
}

// Verificar paths esperados pelo dataset
console.log('\n📋 Verificando paths esperados pelo dataset:');
const imoveis = [
  { id: 1, tipo: 'Apartamento', imagensCount: 4 },
  { id: 2, tipo: 'Cobertura', imagensCount: 5 },
  { id: 3, tipo: 'Casa', imagensCount: 3 },
  { id: 4, tipo: 'Apartamento', imagensCount: 4 },
  { id: 5, tipo: 'Casa', imagensCount: 5 },
  { id: 6, tipo: 'Studio', imagensCount: 3 },
  { id: 7, tipo: 'Cobertura', imagensCount: 4 },
  { id: 8, tipo: 'Apartamento', imagensCount: 5 },
  { id: 9, tipo: 'Apartamento', imagensCount: 3 },
  { id: 10, tipo: 'Casa', imagensCount: 4 },
];

let totalEsperado = 0;
let totalEncontrado = 0;
const faltando = [];

imoveis.forEach(imovel => {
  const tipoNormalizado = imovel.tipo.toLowerCase();
  
  // Verificar capa
  const capaPath = path.join(CAPAS_DIR, `capa-${imovel.id}.webp`);
  const capaPublicPath = `/img/capas/capa-${imovel.id}.webp`;
  totalEsperado++;
  if (fs.existsSync(capaPath)) {
    totalEncontrado++;
  } else {
    faltando.push({ tipo: 'capa', path: capaPublicPath, imovel: imovel.id });
  }
  
  // Verificar imagens internas
  for (let n = 1; n <= imovel.imagensCount; n++) {
    const internaPath = path.join(INTERNAS_DIR, `${tipoNormalizado}-${imovel.id}-${n}.webp`);
    const internaPublicPath = `/img/internas/${tipoNormalizado}-${imovel.id}-${n}.webp`;
    totalEsperado++;
    if (fs.existsSync(internaPath)) {
      totalEncontrado++;
    } else {
      faltando.push({ tipo: 'interna', path: internaPublicPath, imovel: imovel.id, n: n });
    }
  }
});

console.log(`\n  Total esperado: ${totalEsperado}`);
console.log(`  Total encontrado: ${totalEncontrado}`);
console.log(`  Faltando: ${totalEsperado - totalEncontrado}`);

if (faltando.length > 0) {
  console.log('\n  ❌ Arquivos faltando:');
  faltando.forEach(item => {
    console.log(`    - ${item.path} (Imóvel ${item.imovel})`);
  });
} else {
  console.log('\n  ✅ Todas as imagens esperadas existem!');
}

console.log('\n' + '═'.repeat(60));
console.log('\n✅ Diagnóstico completo!\n');

