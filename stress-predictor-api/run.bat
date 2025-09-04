@echo off
echo Starting FastAPI server...

where python >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Python is not installed or not in PATH
    echo Please install Python and try again
    pause
    exit /b 1
)

if not exist "main.py" (
    echo main.py not found in current directory
    echo Please ensure you are in the correct directory
    pause
    exit /b 1
)

python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload

if %ERRORLEVEL% NEQ 0 (
    echo Failed to start server
    pause
    exit /b 1
)
