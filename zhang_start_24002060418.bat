@echo off
chcp 65001 >nul
title 张珑恩 - 24002060418 - 项目启动（端口 8528）
echo ================================================
echo  姓名：张珑恩  学号：24002060418
echo  大模型：DeepSeek-V4.1-Flash
echo  项目端口：8528（8110 + 学号后四位 0418）
echo  启动地址：http://localhost:8528
echo ================================================
echo.

cd /d "%~dp0backend"

if not exist "node_modules" (
    echo [依赖] 未检测到 node_modules，开始安装依赖...
    where cnpm >nul 2>nul
    if %errorlevel%==0 (
        cnpm i
    ) else (
        npm i
    )
    echo.
)

if not exist ".env" (
    echo [警告] 未找到 backend\.env，请先配置 DB_USER、DB_PASSWORD、DB_HOST、DB_NAME
    echo.
)

echo [启动] http://localhost:8528
echo [提示] 关闭此窗口即可停止服务
echo.

node app.js

echo.
echo [退出] 服务已停止，按任意键关闭窗口...
pause >nul
