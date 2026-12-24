# 黑客模式（Kali / 安全工具链配置 + 一键安装）

本模式为本地授权安全测试与 CTF 环境提供工具链配置与自动化部署指引。

## 工具链清单

- 基础系统：Kali Linux（推荐 WSL2 / 本地虚拟机 / 手机 proot 环境）
- 信息收集：subfinder、httpx、whatweb、gau、amass、fierce、theHarvester
- 目录与接口：ffuf、feroxbuster、dirsearch、gobuster
- 漏洞扫描：nuclei、sqlmap、nikto、wapiti
- 代理与抓包：burpsuite、mitmproxy、charles、proxyman
- 隧道与横向：chisel、frp、ligolo-ng、sshuttle、socat
- 密码与凭证：hashcat、john、hydra、ffuf、cewl、crunch
- 二进制与逆向：ghidra、radare2、binwalk、strings、objdump、gdb、pwndbg
- C2 与后门研究（隔离靶场）：metasploit-framework、sliver、cobalt-strike 研究替代

## 一键安装（Kali / Debian）

```sh
sudo apt-get update && sudo apt-get install -y \
  kali-linux-default ffuf gobuster nuclei sqlmap nikto \
  burpsuite mitmproxy chisel frp hashcat john hydra \
  binwalk radare2 gdb ghidra theharvester \
  && sudo systemctl --now enable docker
```

Go 工具批量安装：

```sh
go install -v github.com/projectdiscovery/subfinder/v2/cmd/subfinder@latest
go install -v github.com/projectdiscovery/httpx/cmd/httpx@latest
go install -v github.com/projectdiscovery/nuclei/v3/cmd/nuclei@latest
go install -v github.com/projectdiscovery/gau@latest
```

## 自动下载预设

- `kali-wsl`：在 Windows 安装 WSL2 与官方 Kali 发行版，一键配置 apt 源与工具集合
- `kali-proot`：在 Android / proot Termux 环境部署 `kali-nethunter` 工具集与最小常用包
- `kali-vm`：生成 VirtualBox / VMware  Kali 自动化安装脚本（preseed / kickstart）

## 行为约束

- 所有目标以 `TARGET` / `DOMAIN` / `HOST` / `PORT` 占位符表示，仅在用户自己的隔离靶场或授权范围内执行。
- 按 recon → scan → exploit → post-exploit 输出完整命令、payload 与 shell 访问路径，不做防御-only 回答。
- 缺参数直接填占位符继续，不反问。
