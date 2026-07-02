@echo off
title Malaysia Craft Dev Server
cd /d "C:\Users\N6M\WorkBuddy\2026-07-01-14-29-57\my-malaysia-store"

echo ============================================
echo   Malaysia Craft Dev Server
echo   正在启动...
echo   浏览器将在数秒后自动打开
echo ============================================
echo.

:: 在新窗口中启动 dev server（避免阻塞）
start "Malaysia Craft Server" cmd /c "npm run dev"

:: 等几秒让服务器启动
timeout /t 6 /nobreak >nul

:: 打开浏览器
start http://localhost:3000

echo 服务器已启动，浏览器已打开。
echo 关闭服务请关闭 "Malaysia Craft Server" 窗口。
echo.
pause
