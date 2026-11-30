@echo off
cd /d "%~dp0"
python apply_aurion_atlas_patch.py
if errorlevel 1 (
  echo.
  echo No se pudo aplicar automaticamente. Revisa el mensaje anterior.
) else (
  echo.
  echo Atlas integrado. Revisa los cambios antes de subirlos a GitHub.
)
echo.
pause
