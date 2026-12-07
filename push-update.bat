@echo off
cd /d "%~dp0"
if not exist .git (
  git init -b main
  echo Made a new git folder. Follow the README to connect it to GitHub.
)
set /p VER=New version number (like 1.0.1): 
set /p NOTE=What did you change: 
powershell -NoProfile -Command "Set-Content version.json ('{ \"version\": \"%VER%\", \"notes\": \"%NOTE%\" }')"
git add -A
git commit -m "v%VER%: %NOTE%"
git push
echo.
echo Done! Your site updates in about 1 minute.
pause
