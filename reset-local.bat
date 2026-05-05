@echo off
echo ========================================
echo RESET COMPLETO - Busca Imoveis 013
echo ========================================
echo.

echo [1/6] Parando processos Node.js...
taskkill /F /IM node.exe 2>nul || echo Nenhum processo Node.js encontrado
timeout /t 2 /nobreak >nul

echo [2/6] Removendo diretorios temporarios...
if exist .next rd /s /q .next && echo   - .next removido
if exist .turbo rd /s /q .turbo && echo   - .turbo removido
if exist .vercel rd /s /q .vercel && echo   - .vercel removido
if exist node_modules\.cache rd /s /q node_modules\.cache && echo   - node_modules\.cache removido
if exist .cache rd /s /q .cache && echo   - .cache removido

echo [3/6] Removendo logs antigos...
if exist npm-debug.log del /f /q npm-debug.log && echo   - npm-debug.log removido
if exist yarn-error.log del /f /q yarn-error.log && echo   - yarn-error.log removido
if exist pnpm-debug.log del /f /q pnpm-debug.log && echo   - pnpm-debug.log removido
if exist server-output.log del /f /q server-output.log && echo   - server-output.log removido

echo [4/6] Limpando cache do npm...
call npm cache clean --force
echo   - Cache do npm limpo

echo [5/6] Reinstalando dependencias...
call npm install --legacy-peer-deps
echo   - Dependencias reinstaladas

echo.
echo ========================================
echo RESET CONCLUIDO!
echo ========================================
echo.
echo Execute agora:
echo   npm run build
echo   npm run dev
echo.
pause

