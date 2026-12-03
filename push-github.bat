@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
set REPO=https://github.com/SalmanAlfarizi-msd/portofolio.git
echo ==============================================
echo   Push portofolio ke GitHub + sambung ke Vercel
echo ==============================================
echo.

where git >nul 2>&1
if errorlevel 1 (
  echo [X] Git belum terpasang. Install dari https://git-scm.com lalu jalankan lagi.
  echo GAGAL: git tidak ada> push-log.txt
  pause
  exit /b 1
)

rem Folder CI: _github -> .github
if exist "_github" if not exist ".github" move "_github" ".github" >nul

echo [1/5] Menyiapkan repository Git...
if not exist ".git" git init -b main >nul
git branch -M main >nul 2>&1
git config user.name >nul 2>&1 || git config user.name "Salman Alfarizi"
git config user.email >nul 2>&1 || git config user.email "salmanboyan99@gmail.com"

echo [2/5] Menambahkan file (file rahasia .env.local TIDAK ikut)...
git add -A
git ls-files --cached | findstr /r /i "^\.env\.local$ ^\.env$ ^\.vercel/" >nul
if not errorlevel 1 (
  echo [X] File rahasia ikut ter-add. Dibatalkan demi keamanan.
  git reset >nul
  echo GAGAL: file rahasia ter-add> push-log.txt
  pause
  exit /b 1
)

echo [3/5] Membuat commit...
git diff --cached --quiet || git commit -q -m "Portofolio Salman Alfarizi" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -m "Claude-Session: https://claude.ai/code/session_01HPZrCPawcMXkiLcBW2ZcSb"

echo [4/5] Push ke GitHub (kalau muncul jendela login GitHub, login lalu klik Authorize)...
git remote remove origin >nul 2>&1
git remote add origin %REPO%
git push -u origin main
if errorlevel 1 (
  echo [X] Push gagal.
  echo GAGAL: push> push-log.txt
  pause
  exit /b 1
)
echo PUSH OK> push-log.txt

echo [5/5] Menyambungkan project Vercel ke repo GitHub (deploy otomatis)...
call npx --yes vercel@latest git connect %REPO% --yes
if errorlevel 1 (
  echo VERCEL CONNECT GAGAL>> push-log.txt
) else (
  echo VERCEL CONNECT OK>> push-log.txt
)

echo.
echo Selesai. Repo: https://github.com/SalmanAlfarizi-msd/portofolio
timeout /t 8
