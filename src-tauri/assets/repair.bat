@echo off
net session >nul 2>&1 || (echo Clic derecho: Ejecutar como administrador & pause & exit /b)
DISM /Online /Cleanup-Image /RestoreHealth
sfc /scannow
pause
