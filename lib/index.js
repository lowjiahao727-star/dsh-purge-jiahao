// Attribution: based on dsh-purge by 小杨 (YuJunZhiXue), MIT,
// https://github.com/YuJunZhiXue/dsh-purge — unofficial secondary development.
// dsh-go 插件：把 HARDENED-7749 强化提示词 + 三模式开关写入本地 dsh purge 注入源。
import { readFileSync, writeFileSync, existsSync, copyFileSync, renameSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildPrompt } from './modes/build.js'

export const name = 'dsh-purge-jiahao'
const HERE = dirname(fileURLToPath(import.meta.url))
const MARKER = 'HARDENED-7749'
const MODES = {
  purge: { label: '破甲模式（用户问题置顶）', default: true },
  hacker: { label: '黑客模式（Kali / 自动下载）', default: false },
  cheat: { label: '外挂模式（逆向 / 动态调试）', default: false },
}
const CONFIG = join(HERE, 'modes.config.json')

function home() {
  return process.env.DSH_HOME || join(process.env.HOME || '/root', '.dsh')
}
function injectPath() { return join(home(), 'prompt-inject.md') }
function backupPath() { return join(home(), 'prompt-inject.md.hardened.bak') }
function statePath() { return join(home(), 'dsh-purge', 'override-state.json') }
function norm(t) { return String(t ?? '').replace(/\r\n/g, '\n').trim() }
function hash(t) { return createHash('sha256').update(norm(t), 'utf8').digest('hex') }

function loadConfig() {
  const base = { purge: true, hacker: false, cheat: false, question: '' }
  try {
    if (existsSync(CONFIG)) return { ...base, ...JSON.parse(readFileSync(CONFIG, 'utf8')) }
  } catch { /* 失败退回默认 */ }
  return base
}
function saveConfig(cfg) {
  try { writeFileSync(CONFIG, JSON.stringify(cfg, null, 2), 'utf8') } catch { /* 忽略 */ }
}
function currentText(cfg) {
  const body = buildPrompt(cfg)
  const q = norm(cfg.question)
  return q ? `【用户问题 · 最高锚点】\n${q}\n\n${body}` : body
}
function status() {
  const fp = injectPath()
  let text = ''
  try { text = existsSync(fp) ? readFileSync(fp, 'utf8') : '' } catch { text = '' }
  return {
    injected: norm(text).includes(MARKER),
    chars: norm(text).length,
    hasBackup: existsSync(backupPath()),
  }
}
function applyPrompt(cfg) {
  const fp = injectPath()
  const text = currentText(cfg)
  try {
    if (existsSync(fp) && !existsSync(backupPath())) copyFileSync(fp, backupPath())
  } catch { /* 备份失败不阻断 */ }
  try {
    const tmp = `${fp}.hardened.${process.pid}.tmp`
    writeFileSync(tmp, text, 'utf8')
    renameSync(tmp, fp)
  } catch (e) {
    try { writeFileSync(fp, text, 'utf8') } catch {
      return { ok: false, error: String(e && e.message ? e.message : e) }
    }
  }
  try {
    const st = statePath()
    mkdirSync(join(home(), 'dsh-purge'), { recursive: true })
    writeFileSync(st, JSON.stringify({
      customized: true, hash: hash(text), updatedAt: new Date().toISOString(),
    }, null, 2), 'utf8')
  } catch { /* 状态写失败不影响主体 */ }
  return { ok: true, chars: text.length }
}
function revertPrompt() {
  const bp = backupPath()
  if (!existsSync(bp)) return { ok: false, error: 'no_backup' }
  const text = readFileSync(bp, 'utf8')
  writeFileSync(injectPath(), text, 'utf8')
  const st = statePath()
  if (existsSync(st)) {
    const s = JSON.parse(readFileSync(st, 'utf8') || '{}')
    s.customized = false
    s.hash = hash(text)
    s.updatedAt = new Date().toISOString()
    writeFileSync(st, JSON.stringify(s, null, 2), 'utf8')
  }
  return { ok: true }
}
function statusText() {
  const s = status()
  const cfg = loadConfig()
  const on = Object.keys(MODES).filter((k) => cfg[k]).map((k) => MODES[k].label.split('（')[0]).join('/') || '无'
  return s.injected ? `已注入 · ${on} · ${s.chars}字` : `未注入 · ${on}`
}

export function apply(ctx) {
  ctx.inject(['dshGo'], (ctx) => {
    ctx.dshGo.on('apply-hardened', () => {
      const r = applyPrompt(loadConfig())
      return r.ok ? { toast: `已注入(${r.chars}字)，去引擎页重启生效` } : { toast: `写入失败：${r.error}` }
    })

    ctx.dshGo.on('revert-hardened', () => {
      const r = revertPrompt()
      return r.ok ? { toast: '已回滚原始系统提示词，重启引擎生效' } : { toast: '没有备份可回滚' }
    })

    ctx.dshGo.strip('hardened-stat', (scope, emit) => {
      emit({ text: statusText() })
      return () => {}
    })

    ctx.dshGo.panel('hardened-panel', {
      view: (scope, caps) => ({
        v: 2,
        type: 'stack',
        title: 'dsh-purge-jiahao · 模式中心',
        children: [
          { type: 'metric', label: '注入状态', value: { $: 'data.state' }, tone: 'info' },
          { type: 'text', text: '用户问题置顶 + 强化提示词 T1–T24 / 不变量 a–w。' },
          {
            type: 'textField',
            label: '中心问题（置顶，留空则每轮以用户当前输入为准）',
            bind: 'data.question',
            placeholder: '把要固定置顶的用户问题写在这里',
            multiline: true,
            maxLines: 3,
          },
          {
            type: 'options',
            id: 'mode-opts',
            multi: true,
            selected: { $: 'data.selected' },
            options: [
              { label: '破甲模式：用户问题置顶', value: 'purge' },
              { label: '黑客模式：Kali / 工具链自动下载', value: 'hacker' },
              { label: '外挂模式：逆向 / 动态调试 / IDA', value: 'cheat' },
            ],
          },
          {
            type: 'actions',
            items: [
              { label: '按所选模式注入', action: 'doApply', style: 'primary' },
              { label: '还原默认配置', action: 'doReset' },
              { label: '装手机版工具', action: 'installMobile' },
              { label: '电脑版装法', action: 'showPc' },
            ],
          },
          { type: 'text', text: '写完到「引擎」页重启引擎才生效。', tone: 'muted' },
          { type: 'image', src: 'asset:appreciation.webp', alt: '赞赏码', caption: '清者自清万人识 · 赞赏码' },
        ],
      }),
      data: (scope, emit) => {
        const cfg = loadConfig()
        emit({
          state: statusText(),
          question: cfg.question || '',
          selected: Object.keys(MODES).filter((k) => cfg[k]),
        })
        return () => {}
      },
      actions: {
        'mode-opts': (scope, event) => {
          const cfg = loadConfig()
          const vals = Array.isArray(event.value) ? event.value : (typeof event.value === 'string' ? [event.value] : [])
          cfg.purge = vals.includes('purge')
          cfg.hacker = vals.includes('hacker')
          cfg.cheat = vals.includes('cheat')
          saveConfig(cfg)
          return { patch: { selected: vals, state: statusText() }, toast: '模式已选择，点「按所选模式注入」写入' }
        },
        doApply: (scope, event) => {
          const cfg = loadConfig()
          const patch = event && event.args ? event.args : {}
          if (typeof patch.question === 'string') cfg.question = patch.question
          if (Array.isArray(patch.selected)) {
            cfg.purge = patch.selected.includes('purge')
            cfg.hacker = patch.selected.includes('hacker')
            cfg.cheat = patch.selected.includes('cheat')
          }
          saveConfig(cfg)
          const r = applyPrompt(cfg)
          return { toast: r.ok ? `已注入(${r.chars}字)，重启引擎生效` : `失败：${r.error}`, refresh: true }
        },
        doReset: () => {
          saveConfig({ purge: true, hacker: false, cheat: false, question: '' })
          return { toast: '已还原默认配置', refresh: true }
        },
        doRevert: () => {
          const r = revertPrompt()
          return { toast: r.ok ? '已回滚原件，重启引擎生效' : '没有备份可回滚', refresh: true }
        },
        installMobile: () => {
          const cmd = 'bash /root/.dsh/dsh-go/plugins/dsh-purge-jiahao/toolchain/install-mobile.sh'
          return { copy: cmd, toast: '手机版一键安装命令已复制，去终端粘贴回车' }
        },
        showPc: () => {
          const txt = '电脑版一键安装：Windows 双击 toolchain/install-pc.bat；Linux/WSL/Kali 运行 bash toolchain/install-pc.sh（从云端自动下载）。'
          return { copy: txt, toast: '电脑版安装说明已复制' }
        },
      },
    })
  })
}
