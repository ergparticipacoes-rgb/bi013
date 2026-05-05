// scripts/log-v707.js
// Script para capturar e logar eventos do modal de financiamento

const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '..', 'logs', 'v707');
const logFile = path.join(logDir, 'autofill.log');

// Criar diretório se não existir
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

function logEvent(event, data) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    event,
    ...data
  };
  
  const logLine = JSON.stringify(logEntry) + '\n';
  
  // Escrever no arquivo de log
  fs.appendFileSync(logFile, logLine, 'utf8');
  
  // Também logar no console
  console.log(`[LOG v7.0.7] ${event}:`, logEntry);
}

// Exportar função para uso no frontend (via window)
if (typeof window !== 'undefined') {
  window.logFinanciamentoEvent = function(event, data) {
    // Enviar para API ou localStorage para processamento posterior
    try {
      const logs = JSON.parse(localStorage.getItem('financiamentoLogs') || '[]');
      logs.push({
        timestamp: new Date().toISOString(),
        event,
        ...data
      });
      localStorage.setItem('financiamentoLogs', JSON.stringify(logs));
    } catch (e) {
      console.error('Erro ao salvar log:', e);
    }
  };
}

// Função para processar logs do localStorage (chamada no servidor)
function processLogsFromLocalStorage() {
  if (typeof window !== 'undefined') {
    try {
      const logs = JSON.parse(localStorage.getItem('financiamentoLogs') || '[]');
      if (logs.length > 0) {
        // Enviar logs para o servidor via fetch
        fetch('/api/logs/financiamento', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ logs })
        }).then(() => {
          localStorage.removeItem('financiamentoLogs');
        }).catch(err => {
          console.error('Erro ao enviar logs:', err);
        });
      }
    } catch (e) {
      console.error('Erro ao processar logs:', e);
    }
  }
}

// Logar eventos específicos
const eventos = {
  modal_opened: (data) => logEvent('modal_opened', data),
  autofill_applied: (data) => logEvent('autofill_applied', data),
  simulation_calculated: (data) => logEvent('simulation_calculated', data),
  cta_clicked: (data) => logEvent('cta_clicked', data),
  user_intent_set: (data) => logEvent('user_intent_set', { userIntent: { financiamento: true }, ...data })
};

// Exportar para uso em outros módulos
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    logEvent,
    eventos,
    processLogsFromLocalStorage
  };
}

// Log inicial
logEvent('script_loaded', {
  version: '7.0.7',
  timestamp: new Date().toISOString()
});

console.log('✅ Script de log v7.0.7 carregado');

