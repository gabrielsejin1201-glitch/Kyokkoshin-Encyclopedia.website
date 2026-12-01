@echo off
chcp 65001 >nul
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0INSTALAR_AURION.ps1"
if errorlevel 1 (
  echo.
  echo No se pudo instalar. Comprueba que esta carpeta este dentro de la carpeta principal de AURION.
)
echo.
pause
