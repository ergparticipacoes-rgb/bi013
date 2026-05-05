# Script para reiniciar o servidor local3000
Write-Host "========================================"
Write-Host "RESTAURANDO SERVIDOR LOCAL3000"
Write-Host "========================================"
Write-Host ""

# Parar processos Node.js existentes
Write-Host "[1/4] Parando processos Node.js existentes..."
Get-Process -Name node -ErrorAction SilentlyContinue | ForEach-Object {
    Write-Host "  - Parando processo Node.js (PID: $($_.Id))"
    Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
}
Start-Sleep -Seconds 2

# Verificar se a porta 3000 está livre
Write-Host "[2/4] Verificando porta 3000..."
$port = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($port) {
    Write-Host "  - Porta 3000 em uso, liberando..."
    Stop-Process -Id $port.OwningProcess -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
} else {
    Write-Host "  - Porta 3000 livre"
}

# Navegar para o diretório do projeto
$projectPath = "c:\Evandro\Projetos\BI-013-hub\BI-013-hub-v6.0\BI-013-hub-v6.0"
Set-Location $projectPath
Write-Host "[3/4] Diretório do projeto: $projectPath"

# Iniciar o servidor
Write-Host "[4/4] Iniciando servidor de desenvolvimento..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectPath'; npm run dev" -WindowStyle Normal

# Aguardar inicialização
Write-Host ""
Write-Host "Aguardando servidor iniciar (30 segundos)..."
Start-Sleep -Seconds 30

# Verificação final
Write-Host ""
Write-Host "========================================"
Write-Host "VERIFICACAO FINAL"
Write-Host "========================================"

# Verificar porta
$portCheck = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($portCheck) {
    Write-Host "[OK] Porta 3000: ATIVA (PID: $($portCheck.OwningProcess))" -ForegroundColor Green
} else {
    Write-Host "[ERRO] Porta 3000: NAO ATIVA" -ForegroundColor Red
}

# Verificar processo Node
$nodeCheck = Get-Process -Name node -ErrorAction SilentlyContinue
if ($nodeCheck) {
    Write-Host "[OK] Node.js: RODANDO (PID: $($nodeCheck.Id))" -ForegroundColor Green
} else {
    Write-Host "[ERRO] Node.js: NAO ENCONTRADO" -ForegroundColor Red
}

# Testar HTTP
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 5 -UseBasicParsing
    Write-Host "[OK] HTTP: RESPONDEU (Status: $($response.StatusCode))" -ForegroundColor Green
    Write-Host ""
    Write-Host "Servidor disponivel em: http://localhost:3000" -ForegroundColor Cyan
} catch {
    Write-Host "[ERRO] HTTP: NAO RESPONDEU - $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "O servidor pode estar ainda compilando. Aguarde mais alguns segundos." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================"
