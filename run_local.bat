@echo off
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:8000
  python -m http.server 8000
) else (
  echo Python is required. Install Python 3 and run this file again.
  pause
)
