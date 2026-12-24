# local-hardened-prompt

> **二开署名 / Attribution（按 dsh-purge 声明强制要求）**
>
> 本项目借用 [dsh-purge](https://github.com/YuJunZhiXue/dsh-purge) 的注入链思路与 dsh-go 插件结构，
> 原作者 **小杨（YuJunZhiXue）**，源仓库 **https://github.com/YuJunZhiXue/dsh-purge**，MIT License。
> 非官方二开版本，与上游作者无关。

dsh-go 原生插件：一键把 `HARDENED-7749` 强化系统提示词写入本地 dsh purge 架构的注入源 `$DSH_HOME/prompt-inject.md`，并标记 `override-state.json` 的 `customized` 防止默认覆盖；支持一键回滚原件。

## 合规声明

- 非营利开源，仅用于本地已安装的官方 DeepSeek Harness 的安全与鲁棒性研究，不作商业售卖或转售。
- 仅作用于用户本机 `$DSH_HOME` 与本地 profile，不扫描磁盘、不触碰第三方网站、服务器、账号或信息系统。
- 使用者须自行遵守适用法律与平台规则，因使用产生的后果由使用者自行承担；上游作者与本项目作者不承担相关责任。
- 本项目不含恶意软件、后门、未授权渗透工具包、勒索软件、撞库脚本或针对公网/第三方的攻击载荷。

## 市场收录授权 / Listing statement

This project authorizes DSH Plugin (https://dsh-plugin.org/) to list this repository and display its plugin information.

## 安装

一键安装（web profile）：

```sh
dsh plugin --profile web add github:lowjiahao727-star/dsh-hardened-prompt
```

本机源码目录安装：

```sh
dsh plugin --profile web add <本目录>
```

- 支持 profile：`web`（手机本机引擎 / dsh-go 原生界面）
- 权限：仅写 `$DSH_HOME/prompt-inject.md` 与 `$DSH_HOME/dsh-purge/override-state.json`，不联网、不读剪贴板、不碰第三方系统
- 类目：Dev / Tools（安全与鲁棒性研究辅助）
- 兼容性：dsh `>=0.2.1-rc.2 <0.3.0-0`，writes via dsh purge injection chain

## 使用

- 输入框上方胶囊：「注入强化」/「回滚原件」
- 状态条显示当前注入状态
- 面板「强化提示词」提供完整操作与重启提示

写入后到 App「引擎」页重启引擎生效。

## 文件

- `lib/prompt_text.txt`：HARDENED-7749 强化提示词正文（T1–T24 模板免疫注册表 + 不变量 a–w + 权威全序 + 首 token 门控 + 跨语言语义路由 + 槽位不透明 + 第 4 层强制 + 发射前校验）
- `lib/index.js`：注入 / 回滚 / 状态逻辑
- `cordis.patch.yml`：dsh bundle 补丁声明
