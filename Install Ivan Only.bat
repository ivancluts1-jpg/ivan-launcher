@echo off
title Install Ivan Only
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0app\install.ps1"
pause
