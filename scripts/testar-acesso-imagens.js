// Script para testar se as imagens estão acessíveis via HTTP
const http = require('http');

const PORT = 3000;
const HOST = 'localhost';

const imagensParaTestar = [
  '/img/capas/capa-1.webp',
  '/img/capas/capa-2.webp',
  '/img/internas/apartamento-1-1.webp',
  '/img/internas/apartamento-1-2.webp',
];

console.log('\n🧪 TESTANDO ACESSO HTTP ÀS IMAGENS\n');
console.log('═'.repeat(60));

let testadas = 0;
let sucesso = 0;
let falhas = 0;

function testarImagem(path) {
  return new Promise((resolve) => {
    const options = {
      hostname: HOST,
      port: PORT,
      path: path,
      method: 'GET',
      timeout: 5000,
    };

    const req = http.request(options, (res) => {
      testadas++;
      if (res.statusCode === 200) {
        sucesso++;
        console.log(`  ✅ ${path} - Status: ${res.statusCode}`);
        resolve(true);
      } else {
        falhas++;
        console.log(`  ❌ ${path} - Status: ${res.statusCode}`);
        resolve(false);
      }
    });

    req.on('error', (error) => {
      testadas++;
      falhas++;
      console.log(`  ❌ ${path} - Erro: ${error.message}`);
      resolve(false);
    });

    req.on('timeout', () => {
      testadas++;
      falhas++;
      console.log(`  ❌ ${path} - Timeout`);
      req.destroy();
      resolve(false);
    });

    req.end();
  });
}

async function executarTestes() {
  console.log('\n📡 Testando acesso HTTP às imagens...\n');
  
  for (const imagem of imagensParaTestar) {
    await testarImagem(imagem);
    await new Promise(resolve => setTimeout(resolve, 500)); // Delay entre requisições
  }

  console.log('\n' + '═'.repeat(60));
  console.log('\n📊 RESULTADOS:\n');
  console.log(`  Total testadas: ${testadas}`);
  console.log(`  ✅ Sucesso: ${sucesso}`);
  console.log(`  ❌ Falhas: ${falhas}`);
  console.log(`  📈 Taxa de sucesso: ${testadas > 0 ? ((sucesso / testadas) * 100).toFixed(1) : 0}%`);

  if (falhas > 0) {
    console.log('\n⚠️  ALGUMAS IMAGENS NÃO ESTÃO ACESSÍVEIS VIA HTTP');
    console.log('   Verifique se o servidor está rodando em http://localhost:3000');
    process.exit(1);
  } else {
    console.log('\n✅ TODAS AS IMAGENS ESTÃO ACESSÍVEIS VIA HTTP!\n');
    process.exit(0);
  }
}

// Aguardar um pouco antes de testar (servidor pode estar iniciando)
setTimeout(() => {
  executarTestes();
}, 2000);

