// scripts/log-v63.js
// Script para geração automática de logs e resumo diário v6.3

const fs = require("fs");
const path = require("path");

const LOGS_DIR = path.join(process.cwd(), "logs", "v63");
const DATE_FORMAT = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

// Garantir que o diretório existe
if (!fs.existsSync(LOGS_DIR)) {
  fs.mkdirSync(LOGS_DIR, { recursive: true });
}

function logEvent(eventType, data) {
  const timestamp = new Date().toISOString();
  const logFile = path.join(LOGS_DIR, `${eventType}.log`);
  
  const logEntry = `[${timestamp}] ${JSON.stringify(data)}\n`;
  
  try {
    fs.appendFileSync(logFile, logEntry, "utf-8");
    console.log(`✅ Log registrado: ${eventType}`);
  } catch (error) {
    console.error(`❌ Erro ao registrar log ${eventType}:`, error);
  }
}

function generateDailySummary() {
  const summaryFile = path.join(LOGS_DIR, `summary-${DATE_FORMAT}.log`);
  
  try {
    // Ler logs do dia
    const leadsLog = path.join(LOGS_DIR, "leads.log");
    const shareLog = path.join(LOGS_DIR, "share.log");
    const copyLog = path.join(LOGS_DIR, "copy.log");
    const whatsappLog = path.join(LOGS_DIR, "whatsapp.log");

    let leadsCount = 0;
    let sharesCount = 0;
    let copyPersonalizations = 0;
    let whatsappSends = 0;

    // Contar leads
    if (fs.existsSync(leadsLog)) {
      const leadsContent = fs.readFileSync(leadsLog, "utf-8");
      const todayLeads = leadsContent
        .split("\n")
        .filter((line) => line.includes(DATE_FORMAT)).length;
      leadsCount = todayLeads;
    }

    // Contar compartilhamentos
    if (fs.existsSync(shareLog)) {
      const shareContent = fs.readFileSync(shareLog, "utf-8");
      const todayShares = shareContent
        .split("\n")
        .filter((line) => line.includes(DATE_FORMAT)).length;
      sharesCount = todayShares;
    }

    // Contar personalizações de copy
    if (fs.existsSync(copyLog)) {
      const copyContent = fs.readFileSync(copyLog, "utf-8");
      const todayCopy = copyContent
        .split("\n")
        .filter((line) => line.includes(DATE_FORMAT)).length;
      copyPersonalizations = todayCopy;
    }

    // Contar envios WhatsApp
    if (fs.existsSync(whatsappLog)) {
      const whatsappContent = fs.readFileSync(whatsappLog, "utf-8");
      const todayWhatsApp = whatsappContent
        .split("\n")
        .filter((line) => line.includes(DATE_FORMAT)).length;
      whatsappSends = todayWhatsApp;
    }

    // Gerar resumo
    const summary = `
╔══════════════════════════════════════════════════════════════╗
║              RESUMO NEURAL v6.3 - ${DATE_FORMAT}                ║
╚══════════════════════════════════════════════════════════════╝

📊 MÉTRICAS DO DIA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 Leads Captados:        ${leadsCount}
📤 Compartilhamentos:     ${sharesCount}
✍️  Copy Personalizadas:   ${copyPersonalizations}
📱 Envios WhatsApp:       ${whatsappSends}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📈 PERFORMANCE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Taxa de Compartilhamento: ${leadsCount > 0 ? ((sharesCount / leadsCount) * 100).toFixed(2) : 0}%
Taxa de Personalização:   ${leadsCount > 0 ? ((copyPersonalizations / leadsCount) * 100).toFixed(2) : 0}%

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Resumo gerado automaticamente em ${new Date().toISOString()}
`;

    fs.writeFileSync(summaryFile, summary, "utf-8");
    console.log(`✅ Resumo diário gerado: ${summaryFile}`);
    console.log(summary);
  } catch (error) {
    console.error("❌ Erro ao gerar resumo diário:", error);
  }
}

// Exportar funções para uso externo
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    logEvent,
    generateDailySummary,
  };
}

// Se executado diretamente, gerar resumo
if (require.main === module) {
  generateDailySummary();
}

