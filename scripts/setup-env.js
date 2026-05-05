const fs = require('fs');
const path = require('path');

const envLocalPath = path.join(process.cwd(), '.env.local');
const envExamplePath = path.join(process.cwd(), '.env.example');

const requiredEnvVars = {
  'NODE_ENV': 'development',
  'NEXT_PUBLIC_APP_URL': 'http://localhost:3000',
  'MONGODB_URI': 'mongodb+srv://usuario:senha@cluster.mongodb.net/bi013',
  'UPSTASH_REDIS_REST_URL': 'https://seu-upstash.upstash.io',
  'UPSTASH_REDIS_REST_TOKEN': 'SEU_TOKEN_UPSTASH',
  'NEXTAUTH_SECRET': 'SEU_NEXTAUTH_SECRET',
  'NEXTAUTH_URL': 'http://localhost:3000'
};

function createEnvLocal() {
  let content = '# 🌍 Ambiente\n';
  content += 'NODE_ENV=development\n';
  content += 'NEXT_PUBLIC_APP_URL=http://localhost:3000\n\n';
  content += '# 🧩 Banco principal (MongoDB Atlas)\n';
  content += 'MONGODB_URI=mongodb+srv://usuario:senha@cluster.mongodb.net/bi013\n\n';
  content += '# ⚡ Cache e rate limit (Upstash Redis)\n';
  content += 'UPSTASH_REDIS_REST_URL=https://seu-upstash.upstash.io\n';
  content += 'UPSTASH_REDIS_REST_TOKEN=SEU_TOKEN_UPSTASH\n\n';
  content += '# 🔐 Autenticação / NextAuth (para uso futuro)\n';
  content += 'NEXTAUTH_SECRET=SEU_NEXTAUTH_SECRET\n';
  content += 'NEXTAUTH_URL=http://localhost:3000\n';

  fs.writeFileSync(envLocalPath, content, 'utf8');
  console.log('✅ Arquivo .env.local criado com sucesso!');
}

function validateEnvLocal() {
  if (!fs.existsSync(envLocalPath)) {
    console.log('⚠️  Arquivo .env.local não encontrado. Criando...');
    createEnvLocal();
    return;
  }

  const content = fs.readFileSync(envLocalPath, 'utf8');
  const missingVars = [];

  for (const [key, defaultValue] of Object.entries(requiredEnvVars)) {
    if (!content.includes(`${key}=`)) {
      missingVars.push(key);
    }
  }

  if (missingVars.length > 0) {
    console.log('⚠️  Variáveis faltando no .env.local:', missingVars.join(', '));
    console.log('📝 Adicione as variáveis acima ao seu .env.local');
  } else {
    console.log('✅ Arquivo .env.local está completo!');
  }
}

// Executar validação
validateEnvLocal();

