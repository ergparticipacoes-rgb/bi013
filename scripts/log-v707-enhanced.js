// scripts/log-v707-enhanced.js
// Script aprimorado para capturar e logar eventos do modal de financiamento e UX

const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '..', 'logs', 'v707');
const logFiles = {
  modal: path.join(logDir, 'financiamento-modal.log'),
  autofill: path.join(logDir, 'autofill.log'),
  uiTransitions: path.join(logDir, 'ui-transitions.log'),
  intentTracking: path.join(logDir, 'intent-tracking.log')
};

// Criar diretório se não existir
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

function logEvent(file, event, data) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    event,
    ...data
  };
  
  const logLine = JSON.stringify(logEntry) + '\n';
  const logPath = logFiles[file] || logFiles.modal;
  
  // Escrever no arquivo de log
  fs.appendFileSync(logPath, logLine, 'utf8');
  
  // Também logar no console
  console.log(`[LOG v7.0.7 ${file}] ${event}:`, logEntry);
}

// Exportar função para uso no frontend (via window)
if (typeof window !== 'undefined') {
  window.logFinanciamentoEvent = function(file, event, data) {
    // Enviar para localStorage para processamento posterior
    try {
      const logs = JSON.parse(localStorage.getItem('financiamentoLogs') || '[]');
      logs.push({
        file,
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
  modal_opened: (data) => logEvent('modal', 'modal_opened', data),
  modal_closed: (data) => logEvent('modal', 'modal_closed', data),
  autofill_applied: (data) => logEvent('autofill', 'autofill_applied', data),
  simulation_calculated: (data) => logEvent('autofill', 'simulation_calculated', data),
  cta_clicked: (data) => logEvent('modal', 'cta_clicked', data),
  user_intent_set: (data) => logEvent('intentTracking', 'user_intent_set', { userIntent: { financiamento: true }, ...data }),
  ui_transition: (data) => logEvent('uiTransitions', 'ui_transition', data),
  price_viewed: (data) => logEvent('uiTransitions', 'price_viewed', data),
  button_hovered: (data) => logEvent('uiTransitions', 'button_hovered', data)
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
logEvent('modal', 'script_loaded', {
  version: '7.0.7-enhanced',
  timestamp: new Date().toISOString()
});

console.log('✅ Script de log v7.0.7-enhanced carregado');

