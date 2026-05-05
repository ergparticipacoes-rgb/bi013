# 🧭 CONTEXTO DO PROJETO - Busca Imóveis 013 Hub v5.1

## ⚙️ INFORMAÇÕES DO PROJETO

**Nome:** Busca Imóveis 013 Hub v5.1  
**Modo:** Execução Validada – Liberdade Visual / Copy Fixa  
**Fase Atual:** 2/12 (Hero + Filtro Encontre seu Imóvel)  
**Próxima Fase:** 3/12 (Busca Inteligente com IA)  
**Stack Tecnológica:** Next.js 16 · TailwindCSS · Framer Motion · NextAuth · MongoDB · PWA  
**Design System:** Azul Petróleo #001F33 · Dourado #D9B98E · Neutros leves  
**URL Local:** http://localhost:3000

---

## 🧩 DIRETRIZES GERAIS FIXAS

### ✅ Regras de Ouro

1. **Cursor fixo no projeto** até término da versão v5.1 (fase 12/12)
2. **Nenhum outro contexto pode sobrescrever** este ambiente
3. **Stack e estrutura são permanentes** até encerramento final
4. **Copywriting e textos são imutáveis** (aprovados e validados)
5. **Design e efeitos visuais têm liberdade total**
6. **Atualização automática** em localhost:3000 após cada build/ajuste

### 📋 Sequência de Implementação (Linear)

1. ✅ Header (validado)
2. ✅ Hero + Filtro "Encontre seu Imóvel" (validado)
3. ⏳ Busca Inteligente com IA
4. ⏳ Grid de Cidades
5. ⏳ Imóveis em Destaque
6. ⏳ Segmentação de Anunciantes
7. ⏳ Diferenciais
8. ⏳ Conteúdo Descubra
9. ⏳ Depoimentos
10. ⏳ Hub Final (CTA)
11. ⏳ FAQ
12. ⏳ Rodapé

---

## 🎨 DESIGN SYSTEM

### Cores Principais
- **Azul Petróleo:** `#001F33` (bg-[#001F33])
- **Dourado:** `#D9B98E` (text-[#D9B98E], hover)
- **Neutros:** Leves e suaves para contrastes

### Easing (Motion)
- **Padrão:** `ease-[0.25,0.1,0.25,1]` (Bézier curve)
- **Duration:** 300ms para transições padrão

---

## 🧱 ESTADO ATUAL DO PROJETO

### ✅ Blocos Implementados e Validados

#### 1. Header
- ✅ Implementado com blur
- ✅ Ícones funcionais
- ✅ Fixação ao scroll

#### 2. Hero
- ✅ 3 linhas de texto fixas (imutáveis):
  1. "Encontre seu lugar na Baixada Santista e Litoral Sul-SP"
  2. "Conectamos pessoas e imóveis com tecnologia e confiança"
  3. "Buscar ficou simples. Viver bem é o resultado."
- ✅ Sem CTA textual adicional
- ✅ Background com imagem hero-praia.webp

#### 3. Filtro "Encontre seu Imóvel"
- ✅ Finalidades: Venda, Locação, Temporada (botões toggle)
- ✅ Dropdown Cidade (9 cidades da Região 013)
- ✅ Dropdown Tipo de Imóvel (Apartamento, Casa, Sobrado, Cobertura, Kitnet, Terreno, Comercial)
- ✅ Dropdown Faixa de Valor (dinâmico conforme finalidade)
- ✅ Botão CTA "Buscar Imóveis"
- ✅ **Ajustes aplicados:**
  - Posicionado à direita do Hero em desktop
  - Compacto (p-4 sm:p-5, gaps reduzidos)
  - Inicia com "Venda" selecionada por padrão
  - Layout responsivo (vertical em mobile, lado a lado em desktop)

---

## 🔒 FIXAÇÃO DE CONTEXTO

Este documento serve como **baseline definitivo** do projeto.

**Nenhum reset automático, troca de diretório, ou novo projeto é permitido** até o encerramento da fase 12/12.

---

## 📡 MONITORAMENTO

- **Auto-reload:** A cada salvamento em `/app` ou `/components`, recarregar localhost:3000
- **Logs:** Manter limpos (sem console.log redundantes)
- **Build:** Acompanhar em tempo real no navegador

---

## 🚀 PRÓXIMOS PASSOS

### Fase 3/12: Busca Inteligente com IA
- Implementar módulo de busca com IA
- Integrar com filtros existentes
- Manter design system e copywriting fixos

---

**Última atualização:** Reinicialização do ambiente local  
**Status:** ✅ Ambiente ativo e funcionando

