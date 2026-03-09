@echo off
echo ══════════════════════════════════════════
echo   ETERNAL GAME — Building Server...
echo ══════════════════════════════════════════
echo.

g++ -o server.exe server.cpp -lws2_32 2>compile_errors.txt

if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Compilation failed!
    type compile_errors.txt
    pause
    exit /b 1
)

echo [OK] Server compiled successfully!
echo.
echo Starting server...
echo.

server.exe
