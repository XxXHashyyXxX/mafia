@echo off
title Mafia Master - serwer
cd /d "%~dp0"

echo ==================================================
echo   MAFIA MASTER - uruchamianie serwera
echo   Nie zamykaj tego okna w trakcie gry!
echo ==================================================
echo.

rem --- 1. Czy jest Node.js? ---
where node >nul 2>nul
if errorlevel 1 goto NONODE

for /f "tokens=1 delims=v." %%a in ('node -v') do set NODEMAJOR=%%a
if %NODEMAJOR% LSS 22 goto OLDNODE

rem --- 2. Pierwsze uruchomienie: instalacja plikow aplikacji ---
if exist "node_modules\expo\" goto HAVEMODULES
echo Pierwsze uruchomienie - pobieram potrzebne pliki.
echo To moze potrwac kilka minut, prosze czekac...
echo.
call npm install --no-audit --no-fund
if errorlevel 1 goto INSTALLFAIL
:HAVEMODULES

rem --- 3. Modul tunelu (jednorazowo) ---
call npm ls -g @expo/ngrok >nul 2>nul
if not errorlevel 1 goto HAVENGROK
echo.
echo Instaluje modul tunelu - tylko za pierwszym razem...
call npm install -g @expo/ngrok --no-audit --no-fund
if errorlevel 1 goto INSTALLFAIL
:HAVENGROK

rem --- 4. Start serwera przez tunel ---
echo.
echo Uruchamiam serwer. Za chwile pojawi sie KOD QR - zeskanuj go telefonem.
echo.
call npx expo start --tunnel --clear
echo.
echo Serwer zostal zatrzymany.
pause
exit /b 0

:NONODE
echo [BLAD] Na tym komputerze nie ma programu Node.js.
echo Za chwile otworzy sie strona nodejs.org - pobierz wersje LTS,
echo zainstaluj ja, a potem uruchom ten plik ponownie.
echo Instrukcja krok po kroku jest w pliku README.
start "" https://nodejs.org
pause
exit /b 1

:OLDNODE
echo [BLAD] Node.js jest za stary - wersja %NODEMAJOR%, potrzebna co najmniej 22.
echo Pobierz i zainstaluj aktualna wersje LTS ze strony nodejs.org,
echo a potem uruchom ten plik ponownie.
start "" https://nodejs.org
pause
exit /b 1

:INSTALLFAIL
echo.
echo [BLAD] Instalacja nie powiodla sie.
echo Sprawdz polaczenie z internetem i uruchom START.bat jeszcze raz.
echo Jesli blad sie powtarza - zrob zdjecie tego okna i wyslij je autorowi aplikacji.
pause
exit /b 1
