@echo off
echo Limpando caches e builds do projeto Busca Imoveis 013...
echo.

echo Removendo .next...
if exist .next rd /s /q .next

echo Removendo .turbo...
if exist .turbo rd /s /q .turbo

echo Removendo .vercel...
if exist .vercel rd /s /q .vercel

echo Removendo node_modules\.cache...
if exist node_modules\.cache rd /s /q node_modules\.cache

echo Limpando cache do npm...
call npm cache clean --force

echo.
echo Limpeza concluida!
echo Execute: npm run dev
pause

