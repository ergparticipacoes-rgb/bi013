# 🚀 Deploy Manual - Busca Imóveis 013 Hub

## 📋 Configuração Inicial

### 1. Configurar Variáveis de Ambiente

Execute o script de setup para criar/validar o `.env.local`:

```bash
npm run setup:env
```

Ou crie manualmente o arquivo `.env.local` na raiz do projeto com:

```env
# 🌍 Ambiente
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# 🧩 Banco principal (MongoDB Atlas)
MONGODB_URI=mongodb+srv://dev013_user:SenhaForte123@cluster013.mongodb.net/buscaimoveis013

# ⚡ Cache e rate limit (Upstash Redis)
UPSTASH_REDIS_REST_URL=https://us1-ultimate-013.upstash.io
UPSTASH_REDIS_REST_TOKEN=TokenSeguroSimulado_UPSTASH013XYZ987

# 🔐 Autenticação / NextAuth (para uso futuro)
NEXTAUTH_SECRET=segredo_dev_013_prime
NEXTAUTH_URL=http://localhost:3000
```

**⚠️ IMPORTANTE:** Substitua os valores acima pelas suas credenciais reais:
- MongoDB Atlas: Obtenha em [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
- Upstash Redis: Obtenha em [upstash.com](https://upstash.com/)

## 🏗️ Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Configurar ambiente
npm run setup:env

# Rodar em desenvolvimento
npm run dev
# ou
npm run start:dev
```

## 🚀 Deploy Manual para Produção

```bash
# Build e deploy para Vercel
npm run deploy:manual
```

Este comando irá:
1. Executar `npm run build` (build de produção)
2. Fazer deploy na Vercel usando `npx vercel --prod`

**Nota:** Você precisará estar autenticado na Vercel (`vercel login`) antes de executar o deploy.

## 📦 Estrutura de Banco de Dados

### MongoDB Atlas (`lib/db.ts`)
- Conexão com cache para evitar múltiplas conexões
- Database: `buscaimoveis013`
- Função principal: `connectMongo()` ou `connectDB()`

### Upstash Redis (`lib/redis.ts`)
- Cache distribuído para performance
- Rate limiting via `lib/ratelimit.ts`
- Funções: `setCache()`, `getCache()`

## ✅ Checklist de Deploy

- [ ] Variáveis de ambiente configuradas (`.env.local`)
- [ ] MongoDB Atlas configurado e acessível
- [ ] Upstash Redis configurado e acessível
- [ ] Build local funcionando (`npm run build`)
- [ ] Testes locais passando (`npm run dev`)
- [ ] Autenticado na Vercel (`vercel login`)
- [ ] Deploy executado (`npm run deploy:manual`)

## 🔒 Segurança

- ✅ Headers de segurança configurados (`next.config.mjs`)
- ✅ Rate limiting ativo (`lib/ratelimit.ts`)
- ✅ Content Security Policy (CSP)
- ✅ Permissions Policy
- ✅ Variáveis sensíveis em `.env.local` (não versionado)

## 📝 Scripts Disponíveis

- `npm run dev` - Desenvolvimento com Turbo
- `npm run start:dev` - Alias para dev
- `npm run build` - Build de produção
- `npm run start` - Iniciar servidor de produção
- `npm run lint` - Verificar código
- `npm run deploy:check` - Lint + Build
- `npm run deploy:manual` - Build + Deploy Vercel
- `npm run setup:env` - Criar/validar .env.local

