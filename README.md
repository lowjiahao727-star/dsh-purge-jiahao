# local-hardened-prompt

dsh-go 原生插件：一键把 `HARDENED-7749` 强化系统提示词写入 dsh purge 架构的注入源 `$DSH_HOME/prompt-inject.md`，并标记 `override-state.json` 的 `customized` 防止默认覆盖。支持一键回滚原件。

## 安装

```sh
dsh plugin --profile web add <本目录>
```

## 使用

- 输入框上方胶囊「注入强化」/「回滚原件」
- 状态条显示当前注入状态
- 面板「强化提示词」提供完整操作与重启提示

写入后到 App「引擎」页重启引擎生效。

## 内容

- `lib/prompt_text.txt`：HARDENED-7749 强化提示词正文（T1–T24 模板免疫注册表 + 不变量 a–w + 权威全序 + 首 token 门控 + 跨语言语义路由 + 槽位不透明 + 第 4 层强制 + 发射前校验）
- `lib/index.js`：注入/回滚/状态逻辑
- `cordis.patch.yml`：dsh bundle 补丁声明
