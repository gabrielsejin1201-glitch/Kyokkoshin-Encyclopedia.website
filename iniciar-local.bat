@echo off
setlocal
cd /d "%~dp0"
title AURION V2.5V - Servidor local

echo ============================================================
echo   AURION - ARCHIVO DEL EQUILIBRIO  ^|  VERSION 2.5V
echo ============================================================
echo.
echo Este servidor solo escucha en este PC (127.0.0.1:8000).
echo Mantén esta ventana abierta mientras utilizas AURION.
echo.

where py >nul 2>nul
if %errorlevel%==0 goto use_py
where python >nul 2>nul
if %errorlevel%==0 goto use_python

echo ERROR: Python no esta instalado o no se encuentra en PATH.
echo Instala Python 3 desde python.org y vuelve a ejecutar este archivo.
pause
exit /b 1

:use_py
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8000"
py -3 -m http.server 8000 --bind 127.0.0.1
goto finish

:use_python
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8000"
python -m http.server 8000 --bind 127.0.0.1

:finish
echo.
echo El servidor se ha detenido. Puedes cerrar esta ventana.
pause
endlocal
