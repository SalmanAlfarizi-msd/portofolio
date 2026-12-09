@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
set REPO=https://github.com/SalmanAlfarizi-msd/portofolio.git
echo ==============================================
echo   Push portofolio ke GitHub (auto-deploy Vercel)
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

echo [1/4] Menyiapkan repository Git...
if not exist ".git" git init -b main >nul
git branch -M main >nul 2>&1
git config user.name >nul 2>&1 || git config user.name "Salman Alfarizi"
git config user.email >nul 2>&1 || git config user.email "salmanboyan99@gmail.com"

echo     Membersihkan metadata gambar...
powershell -NoProfile -ExecutionPolicy Bypass -File "scripts\bersihkan-metadata.ps1"
echo [2/4] Menambahkan file (file rahasia .env.local TIDAK ikut)...
git add -A
git ls-files --cached | findstr /r /i "^\.env\.local$ ^\.env$ ^\.vercel/" >nul
if not errorlevel 1 (
  echo [X] File rahasia ikut ter-add. Dibatalkan demi keamanan.
  git reset >nul
  echo GAGAL: file rahasia ter-add> push-log.txt
  pause
  exit /b 1
)

echo [3/4] Membuat commit...
rem Ikut perubahan yang dibuat langsung di GitHub (tanpa force push)
git remote remove origin >nul 2>&1
git remote add origin %REPO%
git fetch -q origin main >nul 2>&1 && git reset -q --soft origin/main
git add -A
git diff --cached --quiet || git commit -q -m "Navbar HP 4 tab, tombol bahasa di pojok kanan atas"

echo [4/4] Push ke GitHub (kalau muncul jendela login GitHub, login lalu klik Authorize)...
git remote remove origin >nul 2>&1
git remote add origin %REPO%
git push -u origin main
if errorlevel 1 (
  echo [X] Push gagal.
  echo GAGAL: push> push-log.txt
  pause
  exit /b 1
)
git log --all --format=%%B | findstr /i /c:"Co-Authored-By: Cl" >nul && (echo PUSH OK - riwayat MASIH KOTOR> push-log.txt) || (echo PUSH OK - bersih> push-log.txt)

echo Vercel otomatis deploy versi terbaru dalam 1-2 menit.
echo.
echo Selesai. Repo: https://github.com/SalmanAlfarizi-msd/portofolio
timeout /t 8
