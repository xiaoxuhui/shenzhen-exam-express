'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { setTimeout: delay } = require('node:timers/promises')
const { catalog } = require('../expansion/catalog.cjs')

const OWNER = 'xiaoxuhui'
const ISSUES = '/repos/' + OWNER + '/shenzhen-exam-express/issues'
const LIMIT = 10
const kinds = new Map(Object.entries({
  answer: '答案存疑', unclear: '题意不清', solution: '解析存疑',
  media: '图片或音频异常', scope: '范围存疑', other: '其他问题'
}))

class TriageError extends Error {}
function check(ok, message) {
  if (!ok) throw new TriageError(message)
}

let questions
function questionIndex() {
  if (questions) return questions
  const index = new Map()
  for (const course of catalog()) {
    course.levels.forEach((level, i) => level.qs.forEach((q, j) => {
      index.set([course.id, i, j].join('-'), {
        name: course.name + ' 第' + (i + 1) + '关 第' + (j + 1) + '题',
        max: q[6]?.length || 0
      })
    }))
  }
  return (questions = index)
}

const validCount = n => Number.isSafeInteger(n) && n > 0
const validTime = n => validCount(n) && n <= 9999999999
function aggregate(rows) {
  check(Array.isArray(rows), '输入必须是 JSON 数组')
  const index = questionIndex()
  const unique = new Map()
  const rejected = []
  rows.forEach((row, i) => {
    const { qid, variant, release, kind, count, updated_at } = row || {}
    const question = index.get(qid)
    if (!question || !Number.isInteger(variant) || variant < 0 || variant > question.max ||
        typeof release !== 'string' || !/^(?:0|[1-9]\d{0,4})(?:\.(?:0|[1-9]\d{0,4})){2}$/.test(release) ||
        !kinds.has(kind) || !validCount(count) || !validTime(updated_at)) {
      rejected.push(i)
      return
    }
    const key = [release, qid, variant, kind].join('/')
    const prior = unique.get(key)
    unique.set(key, {
      key, qid, variant, release, kind,
      count: Math.max(count, prior?.count || 0),
      updated_at: Math.max(updated_at, prior?.updated_at || 0)
    })
  })
  return { entries: [...unique.values()], rejected }
}

const day = timestamp => new Date(timestamp * 1000).toISOString().slice(0, 10)

function render(entry) {
  const { key, qid, variant, release, kind, count, updated_at } = entry
  const location = questionIndex().get(qid).name + (variant ? ' 变式' + variant : ' 原题')
  const title = '[题目反馈] ' + location + ' · ' + kinds.get(kind) + ' · v' + release
  const body = [
    '<!-- exam-feedback:v1 ' + key + ' -->',
    '<!-- count=' + count + ' day=' + day(updated_at) + ' -->',
    '',
    '题目标识 `' + qid + '`，变式编号 `' + variant + '`。',
    '累计收到 ' + count + ' 次反馈，最近一次为 ' + day(updated_at) + '（UTC）。',
    '',
    '反馈待核实。请按对应版本复现并独立复核。处理记录请写在评论区。'
  ].join('\n')
  return { title, body }
}

function existingKey(issue, user) {
  if (!issue || issue.pull_request || issue.user?.id !== user.id ||
      issue.user?.login !== OWNER || typeof issue.body !== 'string') return
  return /^<!-- exam-feedback:v1 ([a-z0-9./-]+) -->(?:\r?\n|$)/.exec(issue.body)?.[1]
}

function classify(entry, matches, user) {
  if (!matches.length) return { action: 'create' }
  if (matches.length !== 1) return { action: 'conflict' }
  const [issue] = matches
  const { number, body, state } = issue
  if (!validCount(number) || existingKey(issue, user) !== entry.key) return { action: 'conflict' }
  if (state === 'closed') return { action: 'closed', number }
  const normalized = body.replaceAll('\r\n', '\n')
  const meta = /^<!-- count=(\d+) day=(\d{4}-\d\d-\d\d) -->$/.exec(normalized.split('\n')[1] || '')
  const count = Number(meta?.[1])
  const updated_at = Date.parse(meta?.[2] + 'T00:00:00Z') / 1000
  if (state !== 'open' || !validCount(count) || !Number.isFinite(updated_at)) return { action: 'conflict', number }
  const old = render({ ...entry, count, updated_at })
  if (old.title !== issue.title || old.body !== normalized) return { action: 'conflict', number }
  return { action: entry.count > count && entry.updated_at >= updated_at ? 'update' : 'unchanged', number }
}

async function sync(entries, request, pause = delay) {
  const user = await request('GET', '/user')
  check(user?.login === OWNER && validCount(user.id), 'GitHub 账号与固定仓库所有者不匹配')
  const byKey = new Map()
  for (let page = 1; ; page++) {
    check(page <= 100, 'Issue 分页超过上限，未开始写入')
    const list = await request('GET', ISSUES + '?state=all&creator=' + OWNER +
      '&sort=created&direction=asc&per_page=100&page=' + page)
    check(Array.isArray(list) && list.length <= 100, 'Issue 列表格式异常，未开始写入')
    for (const issue of list) {
      check(validCount(issue?.number) && (typeof issue.body === 'string' || issue.body === null),
        'Issue 数据不完整，未开始写入')
      const key = existingKey(issue, user)
      if (!key) continue
      if (!byKey.has(key)) byKey.set(key, [])
      byKey.get(key).push(issue)
    }
    if (list.length < 100 && !list.hasNext) break
  }
  const actions = entries.map(entry => ({
    ...entry, ...classify(entry, byKey.get(entry.key) || [], user)
  }))
  let writes = 0
  for (const type of ['create', 'update']) {
    for (const item of actions) {
      if (item.action !== type) continue
      if (writes >= LIMIT) {
        item.action = 'deferred'
        continue
      }
      if (writes) await pause(1000)
      const { title, body } = render(item)
      let result
      if (type === 'update') {
        const url = ISSUES + '/' + item.number
        const current = await request('GET', url)
        if (current?.number !== item.number || classify(item, [current], user).action !== 'update') {
          item.action = 'conflict'
          continue
        }
        result = await request('PATCH', url, { body })
      } else {
        result = await request('POST', ISSUES, { title, body })
      }
      check(validCount(result?.number) && existingKey(result, user) === item.key &&
        (type === 'create' || result.number === item.number), '写入结果未确认，请先重新读取 Issue')
      item.number = result.number
      writes++
    }
  }
  return { actions, writes }
}

function github() {
  const git = spawnSync('git', ['-c', 'credential.helper=', '-c', 'credential.helper=wincred', 'credential', 'fill'], {
    input: 'protocol=https\nhost=github.com\n\n', encoding: 'utf8', windowsHide: true, timeout: 15000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_ASKPASS: '', SSH_ASKPASS: '' }
  })
  const token = git.status === 0 && /^password=([^\r\n]+)$/m.exec(git.stdout)?.[1]
  check(token, '无法从 Windows 凭据管理器取得 GitHub 凭据')
  return async (method, route, payload) => {
    const result = await fetch('https://api.github.com' + route, {
      method, redirect: 'error', signal: AbortSignal.timeout(20000),
      headers: {
        Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json', 'User-Agent': 'shenzhen-exam-feedback'
      },
      body: payload && JSON.stringify(payload)
    })
    check(result.ok, 'GitHub ' + method + ' 失败，HTTP ' + result.status)
    const data = await result.json()
    if (Array.isArray(data)) data.hasNext = /rel="next"/.test(result.headers.get('link') || '')
    return data
  }
}

async function main(args) {
  let apply = false
  let input
  while (args.length) {
    const arg = args.shift()
    if (arg === '--apply' && !apply) apply = true
    else if (arg === '--input' && !input && args[0] && !args[0].startsWith('--')) input = args.shift()
    else if (arg !== '--dry-run') throw new TriageError('参数错误，请检查 --apply 或 --input')
    else check(!apply && !args.includes('--apply'), '不能同时指定 --dry-run 和 --apply')
  }
  let rows
  try {
    rows = JSON.parse(fs.readFileSync(input || 0, 'utf8').replace(/^\uFEFF/, ''))
  } catch {
    throw new TriageError('读取 JSON 失败，请检查文件或标准输入')
  }
  const { entries, rejected } = aggregate(rows)
  let report = { mode: apply ? 'apply' : 'dry-run', rejected, writes: 0 }
  if (!apply) report.actions = entries.map(entry => ({ ...entry, ...render(entry) }))
  else if (entries.length) {
    const dir = path.resolve('.check')
    fs.mkdirSync(dir, { recursive: true })
    const lock = path.join(dir, 'triage.lock')
    try { fs.writeFileSync(lock, String(process.pid), { flag: 'wx' }) }
    catch { throw new TriageError('未取得 .check/triage.lock，请检查是否已有同步任务') }
    try { Object.assign(report, await sync(entries, github())) }
    finally { fs.unlinkSync(lock) }
  } else report.actions = []
  console.log(JSON.stringify(report, null, 2))
}

module.exports = { aggregate, render, sync }
if (require.main === module) {
  main(process.argv.slice(2)).catch(err => {
    console.error(err instanceof TriageError ? err.message : '同步异常，请检查网络和本地题库')
    console.error('本轮已停止。若已开始写入，请先核对仓库状态，不要直接重发写请求。')
    process.exitCode = 1
  })
}
