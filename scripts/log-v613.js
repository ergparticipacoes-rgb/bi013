// scripts/log-v613.js
// Sistema de logs automáticos para v6.1.3

const fs = require("fs");
const path = require("path");

const LOGS_DIR = path.join(process.cwd(), "logs", "v613");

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

module.exports = {
  logGallery: (message) => writeLog("gallery.log", message),
  logImages: (message) => writeLog("images.log", message),
  logFinance: (message) => writeLog("finance.log", message),
  logMapbox: (message) => writeLog("mapbox.log", message),
  logUX: (message) => writeLog("ux.log", message),
  logRecommendations: (message) => writeLog("recommendations.log", message),
  logMobile: (message) => writeLog("mobile.log", message),
  logUnsplash: (message) => writeLog("unsplash.log", message),
  logPerformance: (message) => writeLog("performance.log", message),
  logAudit: (message) => writeLog("audit.log", message),
  logLeads: (message) => writeLog("leads.log", message),
};

