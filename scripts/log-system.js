// scripts/log-system.js
// Sistema de logs automáticos para o projeto

const fs = require("fs");
const path = require("path");

const LOGS_DIR = path.join(process.cwd(), "logs");

// Garantir que o diretório logs existe
if (!fs.existsSync(LOGS_DIR)) {
  fs.mkdirSync(LOGS_DIR, { recursive: true });
}

function writeLog(filename, message) {
  const logPath = path.join(LOGS_DIR, filename);
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${message}\n`;
  
  try {
    fs.appendFileSync(logPath, logEntry, "utf-8");
  } catch (error) {
    console.error(`Erro ao escrever log ${filename}:`, error);
  }
}

// Log de build
function logBuild(status, time = null, errors = []) {
  const message = `Build ${status}${time ? ` (${time}ms)` : ""}${errors.length > 0 ? ` - Erros: ${errors.length}` : ""}`;
  writeLog("build.log", message);
  
  if (errors.length > 0) {
    errors.forEach((error) => {
      writeLog("build.log", `  ERROR: ${error}`);
    });
  }
}

// Log de imóveis
function logImoveis(count, action = "carregados") {
  writeLog("imoveis-auto.log", `🧱 Imóveis ${action}: ${count}`);
}

// Log de UX
function logUX(action, details = "") {
  writeLog("ux.log", `UX: ${action} ${details ? `- ${details}` : ""}`);
}

// Log de SEO
function logSEO(action, details = "") {
  writeLog("seo.log", `SEO: ${action} ${details ? `- ${details}` : ""}`);
}

// Log de servidor
function logServer(status, port = 3000) {
  writeLog("server.log", `Servidor ${status} na porta ${port}`);
}

// Log de filtros
function logFiltros(action, details = "") {
  writeLog("filtros.log", `Filtros: ${action} ${details ? `- ${details}` : ""}`);
}

// Log de financeiro
function logFinance(action, details = "") {
  writeLog("finance.log", `Finance: ${action} ${details ? `- ${details}` : ""}`);
}

// Log de UI
function logUI(action, details = "") {
  writeLog("ui.log", `UI: ${action} ${details ? `- ${details}` : ""}`);
}

// Log de comercial
function logComercial(action, details = "") {
  writeLog("comercial.log", `Comercial: ${action} ${details ? `- ${details}` : ""}`);
}

// Exportar funções
module.exports = {
  writeLog,
  logBuild,
  logImoveis,
  logUX,
  logSEO,
  logServer,
  logFiltros,
  logFinance,
  logUI,
  logComercial,
};

