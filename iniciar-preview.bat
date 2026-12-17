@echo off
setlocal
title POEfan - Preview
cd /d "%~dp0"

set "PORT=4173"
set "URL=http://localhost:%PORT%/"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado. Instale o Node.js 20+ e tente novamente.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Instalando dependencias...
  call npm install
  if errorlevel 1 (
    echo [ERRO] Falha no npm install.
    pause
    exit /b 1
  )
)

rem Se o preview ja estiver rodando na porta, apenas abre o navegador.
netstat -ano | findstr /R /C:":%PORT% .*LISTENING" >nul
if not errorlevel 1 (
  echo Preview ja esta rodando em %URL% - abrindo o navegador...
  start "" "%URL%"
  exit /b 0
)

echo Gerando build de producao...
call npm run build
if errorlevel 1 (
  echo [ERRO] Falha no build. Corrija os erros acima.
  pause
  exit /b 1
)

echo.
echo Iniciando preview em %URL%
echo Pressione Ctrl+C para encerrar o servidor.
echo.

call npm run preview -- --port %PORT% --strictPort --open
if errorlevel 1 (
  echo [ERRO] Nao foi possivel iniciar o preview.
  pause
  exit /b 1
)
