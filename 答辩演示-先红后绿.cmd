@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo ==========================================
echo   ATDD Red -^> Green Demo (Group 17)
echo ==========================================
echo.
echo   [1] iter-02 : AC-1.1 / AC-1.2 / AC-1.3
echo   [2] iter-03 : AC-2.1 / AC-2.2 / AC-2.3
echo   [3] iter-05 : AC-3.1 / AC-3.2 / AC-3.3
echo   [4] iter-06 : AC-4.1 / AC-4.2 / AC-4.3
echo.
set /p N="Enter 1-4 (teacher picks an AC): "

if "%N%"=="1" set TESTFILE=tests/iter-02.test.ts
if "%N%"=="2" set TESTFILE=tests/iter-03.test.ts
if "%N%"=="3" set TESTFILE=tests/iter-05.test.ts
if "%N%"=="4" set TESTFILE=tests/iter-06.test.ts
if "%TESTFILE%"=="" goto BAD

echo.
echo ------------------------------------------
echo  STEP 1 : BEFORE IMPLEMENTATION  (RED)
echo  (src removed = initial commit d7c98bd)
echo ------------------------------------------
if exist src_bak ren src_bak src
ren src src_bak
call pnpm vitest run %TESTFILE%
ren src_bak src

echo.
echo ------------------------------------------
echo  STEP 2 : CURRENT IMPLEMENTATION (GREEN)
echo ------------------------------------------
call pnpm vitest run %TESTFILE%
echo.
echo ------------------------------------------
echo  Done. Implementation restored.
echo ------------------------------------------
pause
exit /b 0

:BAD
echo Invalid choice. Please enter 1, 2, 3 or 4.
pause
