@echo off
echo ========================================
echo GitHub Cleanup Script
echo ========================================
echo.

echo Cleaning up test data files...
if exist "curated_Section2All_xls.xlsx" (
    del "curated_Section2All_xls.xlsx"
    echo [DELETED] curated_Section2All_xls.xlsx
)
if exist "FRED_EMPLOYMENT_DATA_2seris.csv" (
    del "FRED_EMPLOYMENT_DATA_2seris.csv"
    echo [DELETED] FRED_EMPLOYMENT_DATA_2seris.csv
)
if exist "FRED_PCE.csv" (
    del "FRED_PCE.csv"
    echo [DELETED] FRED_PCE.csv
)

echo.
echo Cleaning up test scripts...
if exist "backend\test_analysis.py" (
    del "backend\test_analysis.py"
    echo [DELETED] backend\test_analysis.py
)
if exist "backend\test_chartcloner.py" (
    del "backend\test_chartcloner.py"
    echo [DELETED] backend\test_chartcloner.py
)

echo.
echo Removing duplicate storage folder...
if exist "backend\backend\storage" (
    rmdir /s /q "backend\backend\storage"
    echo [DELETED] backend\backend\storage
)

echo.
echo ========================================
echo Cleanup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Run: git status
echo 2. Verify no sensitive files are listed
echo 3. Run: git add .
echo 4. Run: git commit -m "Initial commit"
echo 5. Run: git push
echo.
echo See GITHUB_CHECKLIST.md for details
echo.
pause
