@echo off
cd /d "%~dp0"
title Ivan Only
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
