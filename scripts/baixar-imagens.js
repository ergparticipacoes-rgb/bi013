const fs = require("fs");
const path = require("path");
const fetch = require("node-fetch");



const ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY || "_oMyy22l_W-oBN3qCoaOdzL-SkjqFOoM9CbRbb6qDfA";
const OUTPUT_DIR = path.resolve("./public/img/capas");
const INTERNAL_DIR = path.resolve("./public/img/internas");

async function baixarImagens() {
  console.log("📸 Baixando imagens da Unsplash...");
  const temas = ["apartamento praia", "cobertura litoral", "casa praia", "studio urbano", "praia santista"];
  const count = 10;

  for (let i = 0; i < temas.length; i++) {
    const tema = temas[i];
    const url = `https://api.unsplash.com/photos/random?query=${encodeURIComponent(tema)}&orientation=landscape&count=${count}`;
    const response = await fetch(url, {
      headers: { Authorization: `Client-ID ${ACCESS_KEY}` },
    });

    const data = await response.json();

    if (!Array.isArray(data)) {
      console.error("❌ Resposta inesperada:", data);
      continue;
    }

    for (const [index, photo] of data.entries()) {
      const imgUrl = photo.urls?.regular;
      if (!imgUrl) continue;

      const tipo = tema.split(" ")[0];
      const nomeArquivo = i === 0 ? `capa-${index + 1}.webp` : `${tipo}-${i}-${index + 1}.webp`;
      const destino = i === 0 ? OUTPUT_DIR : INTERNAL_DIR;

      if (!fs.existsSync(destino)) fs.mkdirSync(destino, { recursive: true });

      try {
        const imgResponse = await fetch(imgUrl);
        const buffer = await imgResponse.buffer();
        fs.writeFileSync(path.join(destino, nomeArquivo), buffer);
        console.log(`✅ ${nomeArquivo} salvo`);
      } catch (err) {
        console.error(`⚠️ Erro ao salvar ${nomeArquivo}:`, err.message);
      }
    }
  }
}

baixarImagens().then(() => console.log("🎉 Concluído!"));
