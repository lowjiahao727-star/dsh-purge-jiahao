#!/usr/bin/env bash
# 手机版一键云端安装器（Android proot / Ubuntu arm64）
# 从云端 apt + PyPI 拉取，全自动化，无需手动操作散文件
set -e
echo "== 1/4 修复 apt 架构 =="
dpkg --remove-architecture amd64 2>/dev/null || true
apt-get update -qq

echo "== 2/4 安装 apt 工具链 =="
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq \
  gdb binwalk radare2 strace ltrace file curl wget unzip \
  python3-pip python3-dev build-essential git nmap sqlmap ffuf \
  >/dev/null

echo "== 3/4 安装 Python 逆向包 =="
pip3 install -q --break-system-packages \
  frida frida-tools capstone keystone-engine unicorn pyelftools ropper

echo "== 4/4 校验 =="
for t in gdb binwalk radare2 file strace nmap sqlmap ffuf frida ropper; do
  command -v "$t" >/dev/null && echo "  OK  $t" || echo "  --  $t"
done
python3 -c "import frida,capstone,keystone,unicorn,elftools; print('  OK  python RE modules')"
echo "手机版工具链完成"

# 修复 frida-tools 控制台入口（proot 环境下 pip 有时不生成 bin）
python3 - <<'PY'
import importlib.metadata as md, os
from pathlib import Path
try:
    dist = md.distribution('frida-tools')
except Exception:
    raise SystemExit(0)
d = Path('/usr/local/bin')
for e in dist.entry_points:
    mod, fn = e.value.split(':')
    p = d / e.name
    p.write_text(f'#!/usr/bin/env python3\nfrom {mod} import {fn}\n{fn}()\n')
    os.chmod(p, 0o755)
PY
