// scripts/log-v62.js
// Sistema de logs automáticos para v6.2

const fs = require("fs");
const path = require("path");

const LOGS_DIR = path.join(process.cwd(), "logs", "v62");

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
  logRecommendation: (message) => writeLog("recommendation.log", message),
  logProfile: (message) => writeLog("profile.log", message),
  logLeadScore: (message) => writeLog("leadscore.log", message),
  logAnalytics: (message) => writeLog("analytics.log", message),
  logMonetization: (message) => writeLog("monetization.log", message),
  logABTest: (message) => writeLog("abtest.log", message),
};

