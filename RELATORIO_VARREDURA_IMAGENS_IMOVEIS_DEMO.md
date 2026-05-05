INSTRUÇÕES OFICIAIS PARA O CURSOR — ETAPA 2 (SUBSTITUIÇÃO DE IMAGENS)
🎯 OBJETIVO:
Substituir todas as imagens genéricas dos imóveis (capas e internas)
por novas imagens realistas e coerentes com o contexto litorâneo
da Baixada Santista, mantendo a estrutura, os nomes e a compatibilidade total
com o dataset `imoveisDemo`.

---

📁 DIRETÓRIOS-ALVO:
1. /public/img/capas/
   - Arquivos: capa-1.webp até capa-10.webp
   - Contexto: fotos de imóveis litorâneos reais (fachadas, varandas, vista mar)
   - Estilo: luz natural, tons claros, clima de verão, arquitetura moderna

2. /public/img/internas/
   - Arquivos: {tipo}-{id}-{n}.webp
   - Exemplo: apartamento-1-1.webp, casa-3-1.webp, cobertura-2-1.webp
   - Contexto: interiores veraneios, salas iluminadas, varandas, cozinhas modernas, áreas de lazer

---

📸 PADRÕES VISUAIS A MANTER:
- Contexto litorâneo (Baixada Santista / litoral SP)
- Luz solar, céu limpo, ambientes claros
- Estilo realista (sem IA perceptível, sem marca d’água)
- Arquitetura brasileira moderna, estilo praiano
- Sem pessoas, sem logotipos
- Tons neutros e azuis predominantes

---

📐 REGRAS TÉCNICAS:
- Manter mesmo nome de arquivo e formato (.webp)
- Tamanho máximo: 1920px de largura
- Compressão: qualidade 80%
- Relação de aspecto: 16:9
- Peso máximo por imagem: 350KB
- Nenhuma alteração em paths, imports ou código

---

🧩 MAPEAMENTO APLICAR:

| Tipo de Imóvel | IDs | Capas | Internas |
|----------------|------|--------|-----------|
| Apartamento | 1, 4, 8 | capa-1.webp, capa-4.webp, capa-8.webp | apartamento-{id}-{n}.webp |
| Cobertura | 2, 7 | capa-2.webp, capa-7.webp | cobertura-{id}-{n}.webp |
| Casa | 3, 5 | capa-3.webp, capa-5.webp | casa-{id}-{n}.webp |
| Studio | 6 | capa-6.webp | studio-{id}-{n}.webp |

---

📊 EXPECTATIVA DE SAÍDA:
1. Substituição concluída com novas imagens reais
2. Todas as imagens visualmente únicas e coerentes
3. Nenhum path alterado
4. Nenhum erro de build
5. Relatório final com:
   - Total de imagens substituídas
   - Peso médio final
   - Amostras visuais (miniaturas)
   - Validação de coerência (tipo ↔ imagem)

---

📌 INSTRUÇÕES DE EXECUÇÃO:
- Usar fontes de imagens realistas e consistentes
- Aplicar leve tratamento de cor (verão, praia)
- Evitar ruído ou saturação excessiva
- Garantir uniformidade de iluminação entre imóveis

---

📈 OUTPUT FINAL ESPERADO:
**Relatório Técnico — Etapa 2: Substituição Realista Concluída**
Incluindo:
- Tabela com novas imagens
- Peso médio final
- Avaliação de coerência visual
- Status de build e integridade