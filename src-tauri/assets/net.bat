@echo off
net session >nul 2>&1 || (echo Clic derecho: Ejecutar como administrador & pause & exit /b)
ipconfig /flushdns
netsh winsock reset
echo Reinicia la PC para terminar.
pause
