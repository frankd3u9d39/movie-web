@echo off
echo ========================================
echo VODFLIX Database Setup
echo ========================================
echo.

REM Set XAMPP MySQL path
set MYSQL_PATH=C:\xampp\mysql\bin\mysql.exe

REM Check if MySQL exists
if not exist "%MYSQL_PATH%" (
    echo ERROR: MySQL not found at %MYSQL_PATH%
    echo Please update MYSQL_PATH in this script.
    pause
    exit /b 1
)

REM Prompt for MySQL password
set /p MYSQL_PASSWORD="Enter MySQL root password (press Enter if no password): "

echo.
echo [1/2] Creating database...
if "%MYSQL_PASSWORD%"=="" (
    "%MYSQL_PATH%" -u root -e "CREATE DATABASE IF NOT EXISTS vodflix CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
) else (
    "%MYSQL_PATH%" -u root -p%MYSQL_PASSWORD% -e "CREATE DATABASE IF NOT EXISTS vodflix CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
)

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to create database. Check MySQL credentials.
    pause
    exit /b 1
)

echo SUCCESS: Database 'vodflix' created!
echo.
echo [2/2] Importing schema...

if "%MYSQL_PASSWORD%"=="" (
    "%MYSQL_PATH%" -u root vodflix < database_schema.sql
) else (
    "%MYSQL_PATH%" -u root -p%MYSQL_PASSWORD% vodflix < database_schema.sql
)

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to import schema.
    pause
    exit /b 1
)

echo SUCCESS: Schema imported!
echo.
echo ========================================
echo Database setup complete!
echo ========================================
echo.
echo Next steps:
echo 1. Configure backend/.env with database credentials
echo 2. Run: cd backend
echo 3. Run: php test_db.php
echo 4. Run: php seed_sample_data.php
echo.
pause
