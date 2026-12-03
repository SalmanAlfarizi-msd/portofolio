@echo off
title Portofolio Salman - Dev Server
cd /d "%~dp0"
echo ==============================================
echo   Menjalankan website portofolio
echo ==============================================

set "PATH=%PATH%;%ProgramFiles%\nodejs;%APPDATA%\npm"

where node >nul 2>nul
if errorlevel 1 (
  echo [1/4] Node.js belum ada, menginstal Node.js LTS lewat winget...
  winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
  set "PATH=%PATH%;%ProgramFiles%\nodejs"
) else (
  echo [1/4] Node.js sudah terpasang.
)
node -v || (echo Node.js gagal dipasang. Instal manual dari https://nodejs.org lalu jalankan file ini lagi. & pause & exit /b 1)

where pnpm >nul 2>nul
if errorlevel 1 (
  echo [2/4] Menginstal pnpm...
  call npm install -g pnpm
) else (
  echo [2/4] pnpm sudah terpasang.
)

if not exist ".env.local" (
  copy /y "env.local.template" ".env.local" >nul
  echo [i] File .env.local dibuat dari env.local.template
)

echo [3/4] Menginstal library proyek (pertama kali agak lama)...
call pnpm install
if errorlevel 1 (echo Gagal install library. & pause & exit /b 1)

echo [4/4] Menjalankan server... browser akan terbuka otomatis.
start "" cmd /c "timeout /t 15 /nobreak >nul & start http://localhost:3000"
call pnpm dev
pause
