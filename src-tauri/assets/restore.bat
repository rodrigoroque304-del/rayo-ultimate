@echo off
net session >nul 2>&1 || (echo Clic derecho: Ejecutar como administrador & pause & exit /b)
powershell -NoProfile -Command "Checkpoint-Computer -Description 'Rayo Ultimate' -RestorePointType MODIFY_SETTINGS"
echo Listo. Si hubo un aviso, activa Proteccion del sistema en C:
pause
