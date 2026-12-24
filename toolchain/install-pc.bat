@echo off
chcp 65001 >nul
title dsh-purge-jiahao 电脑版工具链一键安装
echo == 1/4 检测 winget ==
where winget >nul 2>nul || (echo 请先安装 Windows 11 或winget & pause & exit /b 1)
echo == 2/4 安装 Windows 逆向与黑客工具 ==
winget install -e --accept-source-agreements --accept-package-agreements CheatEngine.CheatEngine
winget install -e --accept-source-agreements --accept-package-agreements x64dbg.x64dbg
winget install -e --accept-source-agreements --accept-package-agreements Ghidra.Ghidra
winget install -e --accept-source-agreements --accept-package-agreements Git.Git
winget install -e --accept-source-agreements --accept-package-agreements Python.Python.3.12
winget install -e --accept-source-agreements --accept-package-agreements Nmap.Nmap
winget install -e --accept-source-agreements --accept-package-agreements BurpSuiteCommunity.PortSwigger
echo == 3/4 安装 Python 逆向包 ==
python -m pip install -q --upgrade pip
python -m pip install -q frida frida-tools capstone keystone-engine unicorn pyelftools ropper requests
echo == 4/4 完成 ==
echo IDA Pro 为商业软件，如需安装请自行提供授权包
pause
