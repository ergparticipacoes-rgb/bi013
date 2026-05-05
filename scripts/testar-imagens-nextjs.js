// Testar se as imagens estão acessíveis via Next.js
const fs = require('fs');
const path = require('path');

console.log('\n🧪 TESTE DE ACESSIBILIDADE DAS IMAGENS\n');
console.log('═'.repeat(60));

// Testar uma capa
const capaPath = path.join(process.cwd(), 'public', 'img', 'capas', 'capa-1.webp');
const capaPublicPath = '/img/capas/capa-1.webp';

console.log('\n📸 Testando capa:');
console.log(`  Arquivo físico: ${capaPath}`);
console.log(`  Existe: ${fs.existsSync(capaPath) ? '✅' : '❌'}`);
console.log(`  Path público: ${capaPublicPath}`);
if (fs.existsSync(capaPath)) {
  const stats = fs.statSync(capaPath);
  console.log(`  Tamanho: ${(stats.size / 1024).toFixed(2)} KB`);
  console.log(`  ✅ Arquivo existe e está acessível`);
} else {
  console.log(`  ❌ Arquivo não encontrado!`);
}

// Testar uma interna
const internaPath = path.join(process.cwd(), 'public', 'img', 'internas', 'apartamento-1-1.webp');
const internaPublicPath = '/img/internas/apartamento-1-1.webp';

console.log('\n🖼️  Testando imagem interna:');
console.log(`  Arquivo físico: ${internaPath}`);
console.log(`  Existe: ${fs.existsSync(internaPath) ? '✅' : '❌'}`);
console.log(`  Path público: ${internaPublicPath}`);
if (fs.existsSync(internaPath)) {
  const stats = fs.statSync(internaPath);
  console.log(`  Tamanho: ${(stats.size / 1024).toFixed(2)} KB`);
  console.log(`  ✅ Arquivo existe e está acessível`);
} else {
  console.log(`  ❌ Arquivo não encontrado!`);
}

console.log('\n📋 NOTA:');
console.log('  No Next.js, arquivos em /public são servidos na raiz.');
console.log('  /public/img/capas/capa-1.webp → http://localhost:3000/img/capas/capa-1.webp');
console.log('  /public/img/internas/apartamento-1-1.webp → http://localhost:3000/img/internas/apartamento-1-1.webp');

console.log('\n' + '═'.repeat(60));
console.log('\n✅ Teste completo!\n');

