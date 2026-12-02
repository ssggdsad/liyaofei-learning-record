@echo off
chcp 65001 >nul
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python preview.py %*) else (py -3 preview.py %*)
set "liyaofei_exit=%errorlevel%"
if not "%liyaofei_exit%"=="0" pause
exit /b %liyaofei_exit%
