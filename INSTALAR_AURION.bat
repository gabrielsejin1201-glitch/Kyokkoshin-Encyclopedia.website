@echo off
chcp 65001 >nul
title AURION - Integracion Atlas 3D
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0INSTALAR_AURION.ps1"
