#!/usr/bin/env bash
# 电脑版一键云端安装器（Linux / WSL2 / Kali / macOS）
set -e
echo "== 1/4 更新源 =="
if command -v apt-get >/dev/null; then
  sudo apt-get update -qq
  echo "== 2/4 apt 工具链（Kali/Debian/Ubuntu） =="
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq \
    gdb binwalk radare2 strace ltrace file curl wget unzip git \
    nmap sqlmap ffuf hashcat john hydra ghidra \
    python3-pip python3-dev build-essential >/dev/null
elif command -v brew >/dev/null; then
  echo "== 2/4 brew 工具链（macOS） =="
  brew install gdb binwalk radare2 nmap sqlmap ffuf python3 >/dev/null
fi
echo "== 3/4 Go 工具批量安装 =="
if command -v go >/dev/null; then
  go install -v github.com/projectdiscovery/subfinder/v2/cmd/subfinder@latest
  go install -v github.com/projectdiscovery/httpx/cmd/httpx@latest
  go install -v github.com/projectdiscovery/nuclei/v3/cmd/nuclei@latest
  go install -v github.com/projectdiscovery/gau@latest
fi
echo "== 4/4 Python 逆向包 =="
python3 -m pip install -q --break-system-packages \
  frida frida-tools capstone keystone-engine unicorn pyelftools ropper
echo "电脑版工具链完成"
