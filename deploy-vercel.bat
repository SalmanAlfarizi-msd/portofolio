@echo off
title Deploy Portofolio ke Vercel
cd /d "%~dp0"
set "PATH=%PATH%;%ProgramFiles%\nodejs;%APPDATA%\npm"
echo ==============================================
echo   Deploy website portofolio ke Vercel
echo ==============================================
echo.

echo [1/4] Cek login Vercel...
call npx --yes vercel@latest whoami >nul 2>nul
if errorlevel 1 (
  echo   Belum login. Browser akan terbuka: masuk / daftar Vercel ^(paling gampang pakai akun GitHub^),
  echo   lalu klik Allow Access. Setelah itu kembali ke jendela ini.
  call npx --yes vercel@latest login
  if errorlevel 1 (echo Login gagal. & pause & exit /b 1)
)
echo.

echo [2/4] Menghubungkan folder ke project Vercel "salman-alfarizi"...
call npx --yes vercel@latest link --yes --project salman-alfarizi
if errorlevel 1 (echo Gagal membuat/menghubungkan project. & pause & exit /b 1)
echo.

rem Pastikan pengaturan dari template ada di .env.local
if not exist ".env.local" type nul > ".env.local"
findstr /b /c:"CONTACT_TO_EMAIL=" ".env.local" >nul 2>nul || (
  if exist "env.local.template" (
    echo.>> ".env.local"
    type "env.local.template" >> ".env.local"
  )
)

echo [3/4] Mengirim pengaturan dari .env.local ke Vercel (nilai rahasia tidak ditampilkan)...
call npx --yes vercel@latest env rm VERCEL_OIDC_TOKEN production --yes >nul 2>nul
for /f "usebackq eol=# tokens=1,* delims==" %%a in (".env.local") do (
  if not "%%b"=="" (
    echo %%a | findstr /b /c:"VERCEL_" >nul || (
      call npx --yes vercel@latest env rm %%a production --yes >nul 2>nul
      <nul set /p "=%%b" | npx --yes vercel@latest env add %%a production >nul 2>nul && echo   - %%a OK
    )
  )
)
echo.

echo [4/4] Build dan deploy versi produksi (sekitar 2-4 menit)...
call npx --yes vercel@latest deploy --prod --yes > deploy-log.txt
if errorlevel 1 (
  echo Deploy gagal. Detail ada di atas.
  pause
  exit /b 1
)
echo.
echo ==============================================
echo   BERHASIL! Website kamu online di:
echo   https://salman-alfarizi.vercel.app
echo ==============================================
start "" "https://salman-alfarizi.vercel.app"
pause
