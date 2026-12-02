@echo off
chcp 65001 >nul
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\Start-Local.ps1" %*
set "liyaofei_exit=%errorlevel%"
if not "%liyaofei_exit%"=="0" pause
exit /b %liyaofei_exit%
