@echo off
echo ========================================
echo Chart AI Assistant - Clean Restart
echo ========================================
echo.

echo [1/3] Stopping existing servers...
echo Killing processes on port 8001 (Backend)...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8001" ^| find "LISTENING"') do taskkill /F /PID %%a 2>nul
echo Killing processes on port 3000 (Frontend)...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":3000" ^| find "LISTENING"') do taskkill /F /PID %%a 2>nul
echo Closing old command windows...
for /f "tokens=2" %%a in ('tasklist /FI "WINDOWTITLE eq backend*" /FO LIST ^| find "PID:"') do taskkill /F /PID %%a 2>nul
for /f "tokens=2" %%a in ('tasklist /FI "WINDOWTITLE eq frontend*" /FO LIST ^| find "PID:"') do taskkill /F /PID %%a 2>nul
timeout /t 2 /nobreak > nul
echo Done.
echo.

echo [2/3] Starting Backend on http://localhost:8001
start "backend" cmd /k "cd backend && python -m uvicorn main:app --reload --host 127.0.0.1 --port 8001"
timeout /t 3 /nobreak > nul
echo.

echo [3/3] Starting Frontend on http://localhost:3000
start "frontend" cmd /k "cd frontend && npm run dev"
echo.
echo ========================================
echo Both servers starting...
echo Backend API: http://localhost:8001/docs
echo Frontend UI: http://localhost:3000
echo ========================================
echo.
echo To stop: Run stop_all.bat
echo Command windows will close automatically.
