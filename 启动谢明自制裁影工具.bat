@echo off
setlocal
cd /d "%~dp0"
if exist "node_modules\electron\dist\electron.exe" (
  start "谢明自制裁影工具" "node_modules\electron\dist\electron.exe" .
  exit /b 0
)
echo.
echo 未找到 Electron 运行环境。
echo 请先在本目录执行： npm install
echo 或直接运行 release 目录中打包好的“谢明自制裁影工具”程序。
echo.
pause
