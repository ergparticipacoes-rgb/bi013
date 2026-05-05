const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const nextPath = path.join(process.cwd(), ".next");
const runtimeFile = path.join(nextPath, "dev", "server", "chunks", "ssr", "[turbopack]_runtime.js");

function log(msg) {
  console.log(`[🧠 Turbopack Fixer] ${msg}`);
}

try {
  // Verificar se o arquivo runtime existe
  if (!fs.existsSync(runtimeFile)) {
    log("⚠️ Runtime ausente! Regenerando cache...");
    
    // Remover cache .next se existir
    if (fs.existsSync(nextPath)) {
      try {
        fs.rmSync(nextPath, { recursive: true, force: true });
        log("✅ Cache .next removido com sucesso.");
      } catch (rmErr) {
        log(`⚠️ Aviso ao remover .next: ${rmErr.message}`);
      }
    }
    
    log("ℹ️ Cache limpo. Iniciando servidor...");
    log("✅ Correção concluída! O servidor será reconstruído agora.");
    
    // Não usar exit para permitir que o próximo comando execute
  } else {
    log("✅ Tudo certo! Runtime intacto.");
    // Não usar exit(0) para permitir que o próximo comando execute
  }
} catch (err) {
  log("⚠️ Falha ao corrigir automaticamente o runtime:");
  console.error(err.message);
  // Continuar mesmo com erro para não bloquear o dev
}

