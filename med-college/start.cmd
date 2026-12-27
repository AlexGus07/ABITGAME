@echo off
cd /d "%~dp0"
echo http://127.0.0.1:8246/
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" (
  "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" -m http.server 8246 --bind 127.0.0.1 --directory site
) else (
  python -m http.server 8246 --bind 127.0.0.1 --directory site
)
pause
