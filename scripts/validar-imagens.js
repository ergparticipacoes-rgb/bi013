// /scripts/validar-imagens.js
// Script para validar existência de todas as imagens do dataset
// Autor: Dev Master Partner (Evandro | Master Build)

const fs = require('fs');
const path = require('path');

const CAPAS_DIR = path.join(process.cwd(), 'public', 'img', 'capas');
const INTERNAS_DIR = path.join(process.cwd(), 'public', 'img', 'internas');

// Mapeamento de imóveis (baseado no dataset)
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

function normalizarTipo(tipo) {
  return tipo.toLowerCase().replace(/\s+/g, '-');
}

function validarImagens() {
  const resultados = {
    capas: { encontradas: [], faltando: [] },
    internas: { encontradas: [], faltando: [] },
    erros: [],
  };

  // Validar capas (capa-1.webp até capa-10.webp)
  for (let i = 1; i <= 10; i++) {
    const nomeArquivo = `capa-${i}.webp`;
    const caminhoCompleto = path.join(CAPAS_DIR, nomeArquivo);
    
    if (fs.existsSync(caminhoCompleto)) {
      const stats = fs.statSync(caminhoCompleto);
      resultados.capas.encontradas.push({
        arquivo: nomeArquivo,
        tamanho: stats.size,
        caminho: caminhoCompleto,
      });
    } else {
      resultados.capas.faltando.push(nomeArquivo);
    }
  }

  // Validar imagens internas
  imoveis.forEach((imovel) => {
    const tipoNormalizado = normalizarTipo(imovel.tipo);
    
    for (let n = 1; n <= imovel.imagensCount; n++) {
      const nomeArquivo = `${tipoNormalizado}-${imovel.id}-${n}.webp`;
      const caminhoCompleto = path.join(INTERNAS_DIR, nomeArquivo);
      
      if (fs.existsSync(caminhoCompleto)) {
        const stats = fs.statSync(caminhoCompleto);
        resultados.internas.encontradas.push({
          arquivo: nomeArquivo,
          tamanho: stats.size,
          caminho: caminhoCompleto,
          imovelId: imovel.id,
          tipo: imovel.tipo,
        });
      } else {
        resultados.internas.faltando.push({
          arquivo: nomeArquivo,
          imovelId: imovel.id,
          tipo: imovel.tipo,
        });
      }
    }
  });

  // Calcular estatísticas
  const totalCapas = 10;
  const totalInternas = imoveis.reduce((sum, imovel) => sum + imovel.imagensCount, 0);
  const capasEncontradas = resultados.capas.encontradas.length;
  const internasEncontradas = resultados.internas.encontradas.length;
  const capasFaltando = resultados.capas.faltando.length;
  const internasFaltando = resultados.internas.faltando.length;

  // Calcular tamanho médio
  const tamanhoMedioCapas = resultados.capas.encontradas.length > 0
    ? resultados.capas.encontradas.reduce((sum, img) => sum + img.tamanho, 0) / capasEncontradas
    : 0;
  const tamanhoMedioInternas = resultados.internas.encontradas.length > 0
    ? resultados.internas.encontradas.reduce((sum, img) => sum + img.tamanho, 0) / internasEncontradas
    : 0;

  return {
    ...resultados,
    estatisticas: {
      capas: {
        total: totalCapas,
        encontradas: capasEncontradas,
        faltando: capasFaltando,
        percentual: ((capasEncontradas / totalCapas) * 100).toFixed(1),
        tamanhoMedioKB: (tamanhoMedioCapas / 1024).toFixed(2),
      },
      internas: {
        total: totalInternas,
        encontradas: internasEncontradas,
        faltando: internasFaltando,
        percentual: ((internasEncontradas / totalInternas) * 100).toFixed(1),
        tamanhoMedioKB: (tamanhoMedioInternas / 1024).toFixed(2),
      },
    },
  };
}

// Executar validação
try {
  const resultados = validarImagens();
  
  console.log('\n📊 VALIDAÇÃO DE IMAGENS - RESULTADOS\n');
  console.log('═'.repeat(60));
  
  console.log('\n📁 CAPAS:');
  console.log(`  Total esperado: ${resultados.estatisticas.capas.total}`);
  console.log(`  ✅ Encontradas: ${resultados.estatisticas.capas.encontradas}`);
  console.log(`  ❌ Faltando: ${resultados.estatisticas.capas.faltando}`);
  console.log(`  📈 Percentual: ${resultados.estatisticas.capas.percentual}%`);
  console.log(`  📦 Tamanho médio: ${resultados.estatisticas.capas.tamanhoMedioKB} KB`);
  
  if (resultados.capas.faltando.length > 0) {
    console.log('\n  Arquivos faltando:');
    resultados.capas.faltando.forEach(arquivo => {
      console.log(`    - ${arquivo}`);
    });
  }
  
  console.log('\n📁 IMAGENS INTERNAS:');
  console.log(`  Total esperado: ${resultados.estatisticas.internas.total}`);
  console.log(`  ✅ Encontradas: ${resultados.estatisticas.internas.encontradas}`);
  console.log(`  ❌ Faltando: ${resultados.estatisticas.internas.faltando}`);
  console.log(`  📈 Percentual: ${resultados.estatisticas.internas.percentual}%`);
  console.log(`  📦 Tamanho médio: ${resultados.estatisticas.internas.tamanhoMedioKB} KB`);
  
  if (resultados.internas.faltando.length > 0) {
    console.log('\n  Arquivos faltando:');
    resultados.internas.faltando.forEach(item => {
      console.log(`    - ${item.arquivo} (Imóvel ${item.imovelId} - ${item.tipo})`);
    });
  }
  
  console.log('\n' + '═'.repeat(60));
  
  // Status final
  const todasEncontradas = resultados.estatisticas.capas.faltando === 0 && 
                          resultados.estatisticas.internas.faltando === 0;
  
  if (todasEncontradas) {
    console.log('\n✅ TODAS AS IMAGENS ENCONTRADAS!\n');
    process.exit(0);
  } else {
    console.log('\n⚠️  ALGUMAS IMAGENS ESTÃO FALTANDO\n');
    process.exit(1);
  }
} catch (error) {
  console.error('❌ Erro ao validar imagens:', error);
  process.exit(1);
}

