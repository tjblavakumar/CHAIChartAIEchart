@echo off
echo ========================================
echo Stopping Chart AI Assistant
echo ========================================
echo.

echo Stopping Backend (port 8001)...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8001" ^| find "LISTENING"') do (
    echo Killing PID %%a
    taskkill /F /PID %%a 2>nul
)
echo.

echo Stopping Frontend (port 3000)...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":3000" ^| find "LISTENING"') do (
    echo Killing PID %%a
    taskkill /F /PID %%a 2>nul
)
echo.

echo Closing command prompt windows...
for /f "tokens=2" %%a in ('tasklist /FI "WINDOWTITLE eq backend*" /FO LIST ^| find "PID:"') do taskkill /F /PID %%a 2>nul
for /f "tokens=2" %%a in ('tasklist /FI "WINDOWTITLE eq frontend*" /FO LIST ^| find "PID:"') do taskkill /F /PID %%a 2>nul
echo.

echo ========================================
echo All servers stopped and windows closed.
echo ========================================
timeout /t 2 /nobreak > nul
