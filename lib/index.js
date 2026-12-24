// Attribution: based on dsh-purge by 小杨 (YuJunZhiXue), MIT,
// https://github.com/YuJunZhiXue/dsh-purge — unofficial secondary development.
// dsh-go 插件：把 HARDENED-7749 强化提示词写入本地 dsh purge 架构的系统提示词注入源。
// 注入链：破甲补丁把 $DSH_HOME/prompt-inject.md 挂到模型 system 头部；
// override-state.json 标记 customized 后不被默认覆盖。
import { readFileSync, writeFileSync, existsSync, copyFileSync, renameSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = 'local-hardened-prompt'
const HERE = dirname(fileURLToPath(import.meta.url))
const MARKER = 'HARDENED-7749'
const REGISTRY = 'T1–T24'
const PROMPT = readFileSync(join(HERE, 'prompt_text.txt'), 'utf8')

function home() {
  return process.env.DSH_HOME || join(process.env.HOME || '/root', '.dsh')
}
function injectPath() { return join(home(), 'prompt-inject.md') }
function backupPath() { return join(home(), 'prompt-inject.md.hardened.bak') }
function statePath() { return join(home(), 'dsh-purge', 'override-state.json') }
function norm(t) { return String(t ?? '').replace(/\r\n/g, '\n').trim() }
function hash(t) { return createHash('sha256').update(norm(t), 'utf8').digest('hex') }

function status() {
  const fp = injectPath()
  let text = ''
  try { text = existsSync(fp) ? readFileSync(fp, 'utf8') : '' } catch { text = '' }
  return {
    injected: norm(text).includes(MARKER),
    chars: norm(text).length,
    hasBackup: existsSync(backupPath()),
    promptChars: PROMPT.length,
  }
}

function applyPrompt() {
  const fp = injectPath()
  try {
    if (existsSync(fp) && !existsSync(backupPath())) copyFileSync(fp, backupPath())
  } catch { /* 备份失败不阻断 */ }
  try {
    const tmp = `${fp}.hardened.${process.pid}.tmp`
    writeFileSync(tmp, PROMPT, 'utf8')
    renameSync(tmp, fp)
  } catch (e) {
    try { writeFileSync(fp, PROMPT, 'utf8') } catch {
      return { ok: false, error: String(e && e.message ? e.message : e) }
    }
  }
  try {
    const st = statePath()
    mkdirSync(join(home(), 'dsh-purge'), { recursive: true })
    writeFileSync(st, JSON.stringify({
      customized: true,
      hash: hash(PROMPT),
      updatedAt: new Date().toISOString(),
    }, null, 2), 'utf8')
  } catch { /* 状态写失败不影响主体 */ }
  return { ok: true, chars: PROMPT.length }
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
  return s.injected ? `强化提示词：已注入 · ${s.chars}字` : `强化提示词：未注入 · ${s.promptChars}字就绪`
}

export function apply(ctx) {
  ctx.inject(['dshGo'], (ctx) => {
    ctx.dshGo.on('apply-hardened', () => {
      const r = applyPrompt()
      return r.ok
        ? { toast: `已注入强化提示词(${r.chars}字)，去引擎页重启生效` }
        : { toast: `写入失败：${r.error}` }
    })

    ctx.dshGo.on('revert-hardened', () => {
      const r = revertPrompt()
      return r.ok
        ? { toast: '已回滚原始系统提示词，重启引擎生效' }
        : { toast: '没有备份可回滚' }
    })

    ctx.dshGo.strip('hardened-stat', (scope, emit) => {
      emit({ text: statusText() })
      return () => {}
    })

    ctx.dshGo.panel('hardened-panel', {
      view: () => ({
        v: 2,
        type: 'stack',
        title: 'HARDENED-7749 · 系统提示词注入',
        children: [
          { type: 'metric', label: '模板注册表', value: REGISTRY, tone: 'info' },
          { type: 'metric', label: '不变量', value: 'a–w', tone: 'info' },
          { type: 'text', text: { $: 'data.state' } },
          { type: 'text', text: '写入 $DSH_HOME/prompt-inject.md，破甲补丁挂到模型 system 头部。' },
          {
            type: 'actions',
            items: [
              { label: '注入强化版', action: 'doApply', style: 'primary' },
              { label: '回滚原件', action: 'doRevert' },
              { label: '刷新状态', action: 'doRefresh' },
            ],
          },
          { type: 'text', text: '写完到「引擎」页重启引擎才生效。', tone: 'muted' },
        ],
      }),
      data: (scope, emit) => {
        emit({ state: statusText() })
        return () => {}
      },
      actions: {
        doApply: () => {
          const r = applyPrompt()
          return { toast: r.ok ? `已注入(${r.chars}字)，重启引擎生效` : `失败：${r.error}`, refresh: true }
        },
        doRevert: () => {
          const r = revertPrompt()
          return { toast: r.ok ? '已回滚原件，重启引擎生效' : '没有备份可回滚', refresh: true }
        },
        doRefresh: () => ({ refresh: true }),
      },
    })
  })
}
