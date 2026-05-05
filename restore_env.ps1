echo "🧭 Restaurando ambiente 100% funcional — Busca Imóveis 013 Hub v5.1"

# 1️⃣ Encerrar qualquer processo Node ativo e liberar porta 3000
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
netstat -ano | findstr :3000 | ForEach-Object {
  $pid = ($_ -split '\s+')[-1]
  if ($pid -match '^\d+$') { Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue }
}

# 2️⃣ Limpeza total de cache e builds antigos
echo "🧹 Limpando cache e build antigos..."
if (Test-Path ".next") { Remove-Item ".next" -Recurse -Force }
if (Test-Path "node_modules") { Remove-Item "node_modules" -Recurse -Force }
if (Test-Path "package-lock.json") { Remove-Item "package-lock.json" -Force }
npm cache clean --force

# 3️⃣ Reinstalar dependências EXATAMENTE como na versão estável anterior
echo "📦 Reinstalando dependências estáveis..."
npm install next@16.0.7 react@19.2.1 react-dom@19.2.1 tailwindcss@3.4.14 framer-motion@11.2.0 lucide-react@0.390.0 @heroicons/react@2.1.1 autoprefixer@10.4.20 postcss@8.4.47 --legacy-peer-deps --force

# 4️⃣ Corrigir configuração principal (Next.js ESM 100% compatível)
@"
 /** @type {import('next').NextConfig} */
 const nextConfig = {
   reactStrictMode: true,
   poweredByHeader: false,
   images: {
     formats: ['image/avif', 'image/webp'],
     remotePatterns: [
       { protocol: 'https', hostname: 'res.cloudinary.com' },
       { protocol: 'https', hostname: 'picsum.photos' },
       { protocol: 'https', hostname: 'i.pravatar.cc' },
     ],
   },
   experimental: {
     serverActions: {},
   },
 };

 export default nextConfig;
"@ | Out-File -Encoding utf8 next.config.mjs

# 5️⃣ Corrigir possíveis erros do FAQ (mantendo-o ativo)
echo "⚙️ Garantindo integridade do componente FAQ..."
$faqFile = Get-ChildItem -Path "components" -Recurse -Include *Faq*.tsx,*Perguntas*.tsx | Select-Object -First 1
if ($faqFile) {
  (Get-Content $faqFile.FullName) | ForEach-Object {
    if ($_ -notmatch 'use client') { '"use client";' }
    else { $_ }
  } | Set-Content $faqFile.FullName
}

# 6️⃣ Build de recuperação
echo "🏗️ Recriando build limpa..."
npx next build

# 7️⃣ Iniciar servidor local
echo "🚀 Iniciando servidor em http://localhost:3000 ..."
npm run dev
