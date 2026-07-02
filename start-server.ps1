$projectPath = "C:\Users\N6M\WorkBuddy\2026-07-01-14-29-57\my-malaysia-store"

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Malaysia Craft Dev Server" -ForegroundColor Cyan
Write-Host "  正在启动..." -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# 启动 dev server 在新窗口中
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectPath'; npm run dev"

# 等服务器就绪
Write-Host "等待服务器就绪（首次编译约 10-15 秒）..."
Start-Sleep -Seconds 15

# 打开浏览器（多重保险）
try {
    # 方法1: cmd start（最通用）
    cmd /c start http://localhost:3000
} catch {
    try {
        # 方法2: .NET 方式
        [System.Diagnostics.Process]::Start("http://localhost:3000")
    } catch {
        try {
            # 方法3: 直接调 Edge
            Start-Process "msedge" "http://localhost:3000"
        } catch {
            Write-Host "⚠️ 无法自动打开浏览器，请手动访问 http://localhost:3000" -ForegroundColor Yellow
        }
    }
}

Write-Host ""
Write-Host "✅ 服务器已启动，浏览器已打开。" -ForegroundColor Green
Write-Host "关闭服务请关闭 Powershell 窗口。" -ForegroundColor Yellow
Write-Host ""
pause
