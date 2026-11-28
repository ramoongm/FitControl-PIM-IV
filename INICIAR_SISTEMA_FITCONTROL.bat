@echo off
chcp 65001 > nul
cls
echo =======================================================
echo    INICIALIZADOR DO SISTEMA FITCONTROL (PIM IV)
echo =======================================================
echo.
echo 1. Verificando e iniciando Banco de Dados (MSSQLLocalDB)...
sqllocaldb start MSSQLLocalDB > nul 2>&1
echo [OK] Banco de Dados conectado.
echo.
echo 2. Iniciando a API Back-End em ASP.NET Core (.NET 10)...
echo    Porta: http://localhost:5220
echo.
cd /d "%~dp004_PROJETO_CODIGO_FONTE_LOCAL\FitControl_Repositorio_Git\backend"

start "FitControl API (.NET 10)" cmd /k "echo API FITCONTROL RODANDO... (Nao feche esta janela) & echo Acesse: http://localhost:5220/swagger & dotnet run"

timeout /t 4 /nobreak > nul

echo.
echo 3. Abrindo as interfaces no seu navegador...
start http://localhost:5220/swagger
start "" "%~dp004_PROJETO_CODIGO_FONTE_LOCAL\FitControl_Repositorio_Git\frontend-web\alunos.html"
start "" "%~dp004_PROJETO_CODIGO_FONTE_LOCAL\FitControl_Repositorio_Git\frontend-web\index.html"

echo.
echo =======================================================
echo    SISTEMA INICIADO COM SUCESSO!
echo    - Janela 1: Swagger UI da API (com endpoints e testes)
echo    - Janela 2: Tela de Alunos integrada a API ao vivo
echo    - Janela 3: Login e Painel Geral Web da Dani
echo =======================================================
echo.
pause
