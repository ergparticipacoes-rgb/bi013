// scripts/gerar-imagens-unsplash.js
// Script para gerar imagens via Unsplash API

const https = require("https");
const fs = require("fs");
const path = require("path");

const UNSPLASH_ACCESS_KEY = "_oMyy22l_W-oBN3qCoaOdzL-SkjqFOoM9CbRbb6qDfA";
const UNSPLASH_API = "https://api.unsplash.com";

// Diretórios
const CAPAS_DIR = path.join(process.cwd(), "public", "img", "capas");
const INTERNAS_BASE_DIR = path.join(process.cwd(), "public", "img", "internas", "auto");

// Temas para busca
const TEMAS = [
  "beach house",
  "luxury apartment",
  "modern architecture",
  "coastal real estate",
  "high-end property",
  "urban studio",
  "seaside villa",
  "contemporary home",
];

// Garantir que os diretórios existem
function ensureDirectories(cidade) {
  if (!fs.existsSync(CAPAS_DIR)) {
    fs.mkdirSync(CAPAS_DIR, { recursive: true });
  }
  
  const cidadeDir = path.join(INTERNAS_BASE_DIR, cidade);
  if (!fs.existsSync(cidadeDir)) {
    fs.mkdirSync(cidadeDir, { recursive: true });
  }
}

// Baixar imagem do Unsplash
function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath);
    
    https.get(url, (response) => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        // Seguir redirect
        https.get(response.headers.location, (redirectResponse) => {
          redirectResponse.pipe(file);
          file.on("finish", () => {
            file.close();
            resolve(filepath);
          });
        }).on("error", reject);
      } else {
        response.pipe(file);
        file.on("finish", () => {
          file.close();
          resolve(filepath);
        });
      }
    }).on("error", (err) => {
      fs.unlink(filepath, () => {});
      reject(err);
    });
  });
}

// Buscar foto no Unsplash
async function searchPhoto(query) {
  return new Promise((resolve, reject) => {
    const encodedQuery = encodeURIComponent(query);
    const url = `${UNSPLASH_API}/photos/random?query=${encodedQuery}&client_id=${UNSPLASH_ACCESS_KEY}&orientation=landscape`;
    
    https.get(url, (res) => {
      let data = "";
      
      res.on("data", (chunk) => {
        data += chunk;
      });
      
      res.on("end", () => {
        try {
          const json = JSON.parse(data);
          if (json.urls && json.urls.regular) {
            resolve(json.urls.regular);
          } else {
            reject(new Error("URL não encontrada na resposta"));
          }
        } catch (error) {
          reject(error);
        }
      });
    }).on("error", reject);
  });
}

// Gerar imagens para um imóvel
async function generateImovelImages(imovelId, cidade, tipo, index) {
  try {
    ensureDirectories(cidade);
    
    const tema = TEMAS[index % TEMAS.length];
    
    // Capa
    console.log(`Gerando capa para imóvel ${imovelId}...`);
    const capaUrl = await searchPhoto(`${tema} ${tipo}`);
    const capaPath = path.join(CAPAS_DIR, `capa-${imovelId}.webp`);
    await downloadImage(capaUrl, capaPath);
    
    // Imagens internas (6 por imóvel)
    const internasDir = path.join(INTERNAS_BASE_DIR, cidade);
    for (let i = 1; i <= 6; i++) {
      console.log(`Gerando imagem interna ${i}/6 para imóvel ${imovelId}...`);
      const internaQuery = `${tipo} interior ${tema}`;
      const internaUrl = await searchPhoto(internaQuery);
      const internaPath = path.join(internasDir, `${tipo}-${imovelId}-${i}.webp`);
      await downloadImage(internaUrl, internaPath);
      
      // Delay para evitar rate limit
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    
    console.log(`✅ Imóvel ${imovelId} concluído!`);
  } catch (error) {
    console.error(`Erro ao gerar imagens para imóvel ${imovelId}:`, error.message);
  }
}

// Função principal
async function main() {
  console.log("🚀 Iniciando geração de imagens via Unsplash...");
  console.log("⚠️  AVISO: Este script faz chamadas reais à API do Unsplash.");
  console.log("⚠️  Para 180 imóveis, serão necessárias ~1260 imagens (1 capa + 6 internas cada).");
  console.log("⚠️  Isso pode levar muito tempo e consumir sua quota da API.\n");
  
  // Logs v613
  const logPath = path.join(process.cwd(), "logs", "v613", "images.log");
  const logMessage = `[${new Date().toISOString()}] Sistema de geração de imagens Unsplash inicializado. Use generateImovelImages() para gerar imagens individuais.\n`;
  
  try {
    // Garantir que o diretório existe
    const logDir = path.dirname(logPath);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
    fs.appendFileSync(logPath, logMessage, "utf-8");
    console.log("✅ Sistema de logs atualizado.");
  } catch (error) {
    console.error("Erro ao escrever log:", error);
  }
  
  console.log("\n📝 Para gerar imagens, use:");
  console.log("   generateImovelImages(imovelId, cidade, tipo, index)");
  console.log("\n📝 Prompts regionais sugeridos:");
  console.log("   - 'apartamento com vista para o mar em Santos'");
  console.log("   - 'casa térrea próxima à praia em Mongaguá'");
  console.log("   - 'cobertura com piscina em Guarujá'");
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { generateImovelImages, searchPhoto, downloadImage };

