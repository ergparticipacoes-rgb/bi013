# 📸 GUIA TÉCNICO — SUBSTITUIÇÃO DE IMAGENS
## Etapa 2: Substituição Realista de Imagens Litorâneas

**Data:** 2025-01-02  
**Versão:** v6.0  
**Status:** 📋 **GUIA DE IMPLEMENTAÇÃO**

---

## 📋 SUMÁRIO EXECUTIVO

Este guia fornece instruções detalhadas para substituir todas as imagens genéricas dos imóveis por imagens realistas e coerentes com o contexto litorâneo da Baixada Santista.

### Limitação Técnica
⚠️ **Nota Importante:** Este processo requer substituição manual de arquivos de imagem. O Cursor AI não pode gerar ou baixar imagens automaticamente. Este guia fornece todas as informações necessárias para realizar a substituição.

---

## 📁 ESTRUTURA DE DIRETÓRIOS

### Diretórios Necessários

```
/public/img/
├── capas/          ✅ Existe (vazio)
└── internas/       ✅ Criado (vazio)
```

### Status Atual

- ✅ `/public/img/capas/` — Diretório existe (vazio)
- ✅ `/public/img/internas/` — Diretório criado (vazio)
- ⚠️ **Ação necessária:** Adicionar imagens físicas nos diretórios

---

## 🗺️ MAPEAMENTO COMPLETO DE IMAGENS

### 📸 CAPAS (10 imagens)

**Diretório:** `/public/img/capas/`  
**Formato:** `.webp`  
**Nomenclatura:** `capa-{n}.webp` (n = 1 a 10)

| Arquivo | Tipo de Imóvel | Contexto Esperado |
|---------|----------------|-------------------|
| `capa-1.webp` | Apartamento | Vista externa de apartamento à beira-mar, varanda, arquitetura moderna |
| `capa-2.webp` | Cobertura | Cobertura com piscina, terraço, vista panorâmica |
| `capa-3.webp` | Casa | Casa térrea com quintal, fachada moderna, ambiente litorâneo |
| `capa-4.webp` | Apartamento | Apartamento moderno, varanda gourmet, vista para o mar |
| `capa-5.webp` | Casa | Casa em condomínio, piscina, área de lazer |
| `capa-6.webp` | Studio | Studio compacto, ambiente moderno e funcional |
| `capa-7.webp` | Cobertura | Cobertura linear, área gourmet, churrasqueira |
| `capa-8.webp` | Apartamento | Apartamento compacto, localização central |
| `capa-9.webp` | Reserva | Disponível para uso futuro |
| `capa-10.webp` | Reserva | Disponível para uso futuro |

**Especificações Técnicas:**
- **Dimensões:** Máx 1920px de largura
- **Aspecto:** 16:9
- **Qualidade:** 80%
- **Peso máximo:** 350KB
- **Formato:** WebP

---

### 🖼️ IMAGENS INTERNAS (32 imagens)

**Diretório:** `/public/img/internas/`  
**Formato:** `.webp`  
**Nomenclatura:** `{tipo}-{id}-{n}.webp`

#### Apartamento (ID: 1) — 4 imagens

| Arquivo | Contexto Esperado |
|---------|-------------------|
| `apartamento-1-1.webp` | Sala de estar ampla, iluminada, vista para o mar |
| `apartamento-1-2.webp` | Varanda gourmet, área externa, mobiliário moderno |
| `apartamento-1-3.webp` | Cozinha integrada, ilha central, eletrodomésticos modernos |
| `apartamento-1-4.webp` | Quarto principal, cama king, decoração litorânea |

#### Cobertura (ID: 2) — 5 imagens

| Arquivo | Contexto Esperado |
|---------|-------------------|
| `cobertura-2-1.webp` | Sala de estar de alto padrão, vista panorâmica |
| `cobertura-2-2.webp` | Piscina privativa, área de lazer, deck |
| `cobertura-2-3.webp` | Terraço gourmet, churrasqueira, área de convivência |
| `cobertura-2-4.webp` | Suíte master, closet, banheiro espaçoso |
| `cobertura-2-5.webp` | Vista externa da cobertura, arquitetura moderna |

#### Casa (ID: 3) — 3 imagens

| Arquivo | Contexto Esperado |
|---------|-------------------|
| `casa-3-1.webp` | Sala de estar integrada, ambiente acolhedor |
| `casa-3-2.webp` | Quintal espaçoso, área verde, edícula |
| `casa-3-3.webp` | Cozinha funcional, área de serviço |

#### Apartamento (ID: 4) — 4 imagens

| Arquivo | Contexto Esperado |
|---------|-------------------|
| `apartamento-4-1.webp` | Sala moderna, decoração contemporânea |
| `apartamento-4-2.webp` | Varanda com vista livre, mobiliário externo |
| `apartamento-4-3.webp` | Quarto, ambiente claro e arejado |
| `apartamento-4-4.webp` | Área de lazer do condomínio, piscina |

#### Casa (ID: 5) — 5 imagens

| Arquivo | Contexto Esperado |
|---------|-------------------|
| `casa-5-1.webp` | Sala de estar ampla, decoração moderna |
| `casa-5-2.webp` | Piscina do condomínio, área de lazer |
| `casa-5-3.webp` | Cozinha gourmet, ilha central |
| `casa-5-4.webp` | Quarto principal, suíte espaçosa |
| `casa-5-5.webp` | Área externa, jardim, portão automático |

#### Studio (ID: 6) — 3 imagens

| Arquivo | Contexto Esperado |
|---------|-------------------|
| `studio-6-1.webp` | Ambiente integrado, cama, sala e cozinha |
| `studio-6-2.webp` | Área de trabalho, escrivaninha moderna |
| `studio-6-3.webp` | Banheiro compacto, box moderno |

#### Cobertura (ID: 7) — 4 imagens

| Arquivo | Contexto Esperado |
|---------|-------------------|
| `cobertura-7-1.webp` | Sala de estar linear, decoração contemporânea |
| `cobertura-7-2.webp` | Área gourmet, churrasqueira, bancada |
| `cobertura-7-3.webp` | Terraço amplo, vista da cidade |
| `cobertura-7-4.webp` | Quarto, ambiente claro e moderno |

#### Apartamento (ID: 8) — 5 imagens

| Arquivo | Contexto Esperado |
|---------|-------------------|
| `apartamento-8-1.webp` | Sala compacta, ambiente funcional |
| `apartamento-8-2.webp` | Cozinha integrada, espaço otimizado |
| `apartamento-8-3.webp` | Quarto, cama de casal, closet |
| `apartamento-8-4.webp` | Banheiro, box, bancada moderna |
| `apartamento-8-5.webp` | Varanda, área externa compacta |

**Especificações Técnicas:**
- **Dimensões:** Máx 1920px de largura
- **Aspecto:** 16:9 (ou proporção adequada ao ambiente)
- **Qualidade:** 80%
- **Peso máximo:** 350KB
- **Formato:** WebP

---

## 🎨 PADRÕES VISUAIS

### Contexto Litorâneo (Baixada Santista)

**Características obrigatórias:**
- ✅ Luz solar natural, céu limpo
- ✅ Ambientes claros e arejados
- ✅ Arquitetura brasileira moderna, estilo praiano
- ✅ Tons neutros (branco, bege, cinza claro)
- ✅ Azuis predominantes (mar, céu)
- ✅ Sem pessoas, sem logotipos, sem marca d'água
- ✅ Estilo realista (sem IA perceptível)

### Estilo por Tipo de Imóvel

#### Apartamentos
- Varandas com vista para o mar
- Ambientes integrados (sala/cozinha)
- Decoração moderna e minimalista
- Iluminação natural abundante

#### Coberturas
- Terraços amplos
- Piscinas privativas
- Áreas gourmet com churrasqueira
- Vista panorâmica da cidade/praia

#### Casas
- Quintais espaçosos
- Áreas de lazer
- Arquitetura térrea ou sobrado
- Integração com área externa

#### Studios
- Ambiente compacto e funcional
- Otimização de espaço
- Mobiliário moderno
- Iluminação estratégica

---

## 🔧 PROCESSO DE SUBSTITUIÇÃO

### Passo 1: Preparação

1. **Verificar diretórios:**
   ```bash
   # Windows PowerShell
   Test-Path "public\img\capas"
   Test-Path "public\img\internas"
   ```

2. **Criar diretórios se necessário:**
   ```bash
   New-Item -ItemType Directory -Path "public\img\capas" -Force
   New-Item -ItemType Directory -Path "public\img\internas" -Force
   ```

### Passo 2: Obtenção de Imagens

**Fontes recomendadas:**
- Unsplash (https://unsplash.com) — Buscar por: "beach apartment", "coastal home", "modern beach house"
- Pexels (https://pexels.com) — Buscar por: "luxury apartment", "beachfront property"
- Imagens próprias (se disponíveis)
- Bancos de imagens profissionais

**Filtros de busca sugeridos:**
- "apartamento vista mar"
- "cobertura piscina"
- "casa litoral"
- "studio moderno"
- "interior litorâneo"
- "varanda praia"

### Passo 3: Processamento de Imagens

**Ferramentas recomendadas:**
- **Online:** Squoosh (https://squoosh.app) — Conversão e compressão WebP
- **Desktop:** GIMP, Photoshop, ImageMagick
- **CLI:** Sharp (Node.js), cwebp (Google)

**Comando Sharp (Node.js):**
```javascript
const sharp = require('sharp');

async function processarImagem(input, output) {
  await sharp(input)
    .resize(1920, null, { 
      withoutEnlargement: true,
      fit: 'inside'
    })
    .webp({ quality: 80 })
    .toFile(output);
}
```

**Comando ImageMagick:**
```bash
magick input.jpg -resize 1920x -quality 80 output.webp
```

**Comando cwebp:**
```bash
cwebp -q 80 -resize 1920 0 input.jpg -o output.webp
```

### Passo 4: Validação

**Executar script de validação:**
```bash
node scripts/validar-imagens.js
```

**Verificações manuais:**
- ✅ Todos os arquivos existem
- ✅ Formato correto (.webp)
- ✅ Nomenclatura correta
- ✅ Tamanho adequado (< 350KB)
- ✅ Dimensões adequadas (máx 1920px)

### Passo 5: Teste

1. **Build do projeto:**
   ```bash
   npm run build
   ```

2. **Servidor local:**
   ```bash
   npm run dev
   ```

3. **Verificar visualmente:**
   - Home: Hero e propriedades em destaque
   - `/imoveis`: Listagem de imóveis
   - `/imoveis/[slug]`: Página de detalhes com galeria

---

## 📊 CHECKLIST DE SUBSTITUIÇÃO

### Capas (10 imagens)

- [ ] `capa-1.webp` — Apartamento vista mar
- [ ] `capa-2.webp` — Cobertura triplex
- [ ] `capa-3.webp` — Casa térrea
- [ ] `capa-4.webp` — Apartamento moderno
- [ ] `capa-5.webp` — Casa condomínio
- [ ] `capa-6.webp` — Studio mobiliado
- [ ] `capa-7.webp` — Cobertura linear
- [ ] `capa-8.webp` — Apartamento compacto
- [ ] `capa-9.webp` — Reserva
- [ ] `capa-10.webp` — Reserva

### Imagens Internas (32 imagens)

#### Apartamento ID 1 (4 imagens)
- [ ] `apartamento-1-1.webp`
- [ ] `apartamento-1-2.webp`
- [ ] `apartamento-1-3.webp`
- [ ] `apartamento-1-4.webp`

#### Cobertura ID 2 (5 imagens)
- [ ] `cobertura-2-1.webp`
- [ ] `cobertura-2-2.webp`
- [ ] `cobertura-2-3.webp`
- [ ] `cobertura-2-4.webp`
- [ ] `cobertura-2-5.webp`

#### Casa ID 3 (3 imagens)
- [ ] `casa-3-1.webp`
- [ ] `casa-3-2.webp`
- [ ] `casa-3-3.webp`

#### Apartamento ID 4 (4 imagens)
- [ ] `apartamento-4-1.webp`
- [ ] `apartamento-4-2.webp`
- [ ] `apartamento-4-3.webp`
- [ ] `apartamento-4-4.webp`

#### Casa ID 5 (5 imagens)
- [ ] `casa-5-1.webp`
- [ ] `casa-5-2.webp`
- [ ] `casa-5-3.webp`
- [ ] `casa-5-4.webp`
- [ ] `casa-5-5.webp`

#### Studio ID 6 (3 imagens)
- [ ] `studio-6-1.webp`
- [ ] `studio-6-2.webp`
- [ ] `studio-6-3.webp`

#### Cobertura ID 7 (4 imagens)
- [ ] `cobertura-7-1.webp`
- [ ] `cobertura-7-2.webp`
- [ ] `cobertura-7-3.webp`
- [ ] `cobertura-7-4.webp`

#### Apartamento ID 8 (5 imagens)
- [ ] `apartamento-8-1.webp`
- [ ] `apartamento-8-2.webp`
- [ ] `apartamento-8-3.webp`
- [ ] `apartamento-8-4.webp`
- [ ] `apartamento-8-5.webp`

---

## 🧪 VALIDAÇÃO TÉCNICA

### Script de Validação

Execute o script para verificar se todas as imagens existem:

```bash
node scripts/validar-imagens.js
```

**Saída esperada:**
```
📊 VALIDAÇÃO DE IMAGENS - RESULTADOS
════════════════════════════════════════════════════════

📁 CAPAS:
  Total esperado: 10
  ✅ Encontradas: 10
  ❌ Faltando: 0
  📈 Percentual: 100.0%
  📦 Tamanho médio: XXX KB

📁 IMAGENS INTERNAS:
  Total esperado: 32
  ✅ Encontradas: 32
  ❌ Faltando: 0
  📈 Percentual: 100.0%
  📦 Tamanho médio: XXX KB

✅ TODAS AS IMAGENS ENCONTRADAS!
```

### Validação de Build

Após substituir as imagens, execute:

```bash
npm run build
```

**Verificações:**
- ✅ Build sem erros
- ✅ Nenhum warning de imagem não encontrada
- ✅ Todas as rotas geradas corretamente

---

## 📈 ESTATÍSTICAS ESPERADAS

### Totais

| Tipo | Quantidade |
|------|------------|
| **Capas** | 10 |
| **Imagens Internas** | 32 |
| **Total de Imagens** | 42 |

### Distribuição por Tipo

| Tipo de Imóvel | Capas | Internas | Total |
|----------------|-------|----------|-------|
| Apartamento | 3 | 13 | 16 |
| Cobertura | 2 | 9 | 11 |
| Casa | 2 | 8 | 10 |
| Studio | 1 | 3 | 4 |
| Reserva | 2 | 0 | 2 |

### Tamanhos Esperados

| Tipo | Tamanho Médio | Peso Máximo |
|------|---------------|-------------|
| **Capas** | ~250KB | 350KB |
| **Internas** | ~200KB | 350KB |

---

## ⚠️ OBSERVAÇÕES IMPORTANTES

### Limitações do Cursor AI

⚠️ **O Cursor AI não pode:**
- Gerar imagens automaticamente
- Baixar imagens de fontes externas
- Processar arquivos binários de imagem
- Substituir arquivos físicos

✅ **O que foi feito:**
- Estrutura de diretórios criada
- Script de validação criado
- Guia completo de implementação
- Mapeamento detalhado de todas as imagens

### Próximos Passos

1. **Obter imagens** de fontes confiáveis (Unsplash, Pexels, etc.)
2. **Processar imagens** (converter para WebP, redimensionar, comprimir)
3. **Substituir arquivos** nos diretórios corretos
4. **Validar** usando o script fornecido
5. **Testar** build e visualização

---

## 📝 CONCLUSÃO

Este guia fornece todas as informações necessárias para realizar a substituição de imagens. O processo requer ação manual para obter e processar as imagens, mas toda a estrutura técnica está preparada e validada.

**Status:** ✅ **ESTRUTURA PRONTA — AGUARDANDO IMAGENS**

---

**Guia gerado por:** Cursor AI Assistant  
**Data:** 2025-01-02  
**Versão:** v6.0

