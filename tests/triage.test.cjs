'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const { aggregate, render, sync } = require('../maintenance/triage.cjs')

const base = { qid: 'math-0-0', variant: 0, release: '1.3.0', kind: 'answer', count: 2, updated_at: 1786800000 }
const user = { id: 77, login: 'xiaoxuhui' }
const route = '/repos/xiaoxuhui/shenzhen-exam-express/issues'
const entries = (...changes) => aggregate(changes.map(v => ({ ...base, ...v }))).entries
const issue = (changes = {}, data = {}) => ({
  number: 1, user, state: 'open', ...render(entries(data)[0]), ...changes
})
function mock(initial = []) {
  const db = structuredClone(initial)
  const calls = []
  async function request(method, url, payload) {
    calls.push({ method, url, payload })
    if (method === 'GET' && url === '/user') return user
    if (method === 'GET' && url.startsWith(route + '?')) {
      assert.ok(url.startsWith(route + '?state=all&creator=xiaoxuhui&sort=created&direction=asc&per_page=100&page='))
      const start = (Number(url.split('=').at(-1)) - 1) * 100
      return structuredClone(db.slice(start, start + 100))
    }
    if (method === 'POST' && url === route) {
      assert.deepEqual(Object.keys(payload).sort(), ['body', 'title'])
      const created = { number: db.length + 1, state: 'open', user, ...payload }
      db.push(created)
      return created
    }
    const found = db.find(v => url === route + '/' + v.number)
    assert.ok(found, 'unexpected route')
    if (method === 'PATCH') {
      assert.deepEqual(Object.keys(payload), ['body'])
      Object.assign(found, payload)
    } else assert.equal(method, 'GET')
    return structuredClone(found)
  }
  return { request, db, calls, run: (...changes) => sync(entries(...changes), request, async () => {}) }
}

test('反馈只接收题库有效变式、版本号、类型、累计整数和秒时间戳', () => {
  const invalid = [
    { qid: 'math-0-999' }, { qid: 'math-0-0\n@owner' }, { variant: '0' }, { variant: -1 }, { variant: 4 },
    { count: 0 }, { count: 1.1 }, { count: 2 ** 53 }, { updated_at: 1786800000000 }, { updated_at: -1 },
    { kind: 'constructor' }, { release: '1.3.0\n' }, { release: '1.3.0 #99' }, { release: ['1.3.0'] }
  ]
  const rows = invalid.map(change => ({ ...base, ...change })).concat(null)
  assert.deepEqual(aggregate(rows), { entries: [], rejected: rows.map((_, i) => i) })
  assert.throws(() => aggregate({ rows }))
  assert.equal(entries(...['answer', 'unclear', 'solution', 'media', 'scope', 'other'].map(kind => ({ kind }))).length, 6)
  const results = entries({ variant: 3, text: '@owner', name: 'SECRET' }, { variant: 3, count: 1 })
  assert.equal(results[0].count, 2)
  assert.doesNotMatch(JSON.stringify([results, render(results[0])]), /SECRET|@owner/)
  assert.doesNotMatch(render(results[0]).body, /1786800000|13:20/)
})

test('默认 CLI 是离线预览，无效输入只给通用错误', () => {
  const cli = (input, ...args) => spawnSync(process.execPath, ['maintenance/triage.cjs', ...args], {
    encoding: 'utf8', input, env: { PATH: '' }, windowsHide: true
  })
  const disabled = cli(JSON.stringify([base]),'--apply')
  assert.notEqual(disabled.status,0)
  assert.match(disabled.stderr,/反馈仅存服务器/)
  const result = cli(JSON.stringify([base, { ...base, count: 5 }, { qid: 'SECRET' }]))
  assert.equal(result.status, 0, result.stderr)
  const preview = JSON.parse(result.stdout)
  assert.equal(preview.mode, 'dry-run')
  assert.equal(preview.writes, 0)
  assert.equal(preview.actions.length, 1)
  assert.equal(preview.actions[0].count, 5)
  assert.deepEqual(preview.rejected, [2])
  assert.doesNotMatch(result.stdout, /SECRET/)
  const broken = cli('SECRET')
  assert.equal(broken.status, 1)
  assert.doesNotMatch(broken.stderr, /SECRET/)
  assert.equal(cli('[]', '--dry-run', '--apply').status, 1)
})

test('同一版本重复同步不累加，只更新增长的计数，关闭后保留原状态，新版本单独建单', async () => {
  const gh = mock()
  assert.equal((await gh.run({}, { count: 5 }, { count: 3 })).writes, 1)
  gh.db[0].body = gh.db[0].body.replaceAll('\n', '\r\n')
  assert.equal((await gh.run({ count: 5 })).writes, 0)
  assert.equal((await gh.run({ count: 3 })).writes, 0)
  assert.equal((await gh.run({ count: 8, updated_at: base.updated_at - 86400 })).writes, 0)
  assert.equal((await gh.run({ count: 8 })).actions[0].action, 'update')
  assert.match(gh.db[0].body, /8 次反馈/)
  gh.db[0].state = 'closed'
  const { actions } = await gh.run({ count: 9 }, { release: '1.3.1' }, { variant: 1 }, { kind: 'media' })
  assert.deepEqual(actions.map(a => a.action), ['closed', 'create', 'create', 'create'])
  assert.equal(gh.db.length, 4)
  assert.equal(gh.db[0].state, 'closed')
  assert.equal(gh.calls.filter(c => c.method === 'PATCH').length, 1)
})

test('分页包含已关闭的记录，忽略 PR、无标记条目和冒用标记的其他账号', async () => {
  const initial = Array.from({ length: 100 }, (_, i) => issue({ number: i + 1, body: '普通问题' }))
  initial[1] = issue({ number: 2, pull_request: {} })
  initial[2] = issue({ number: 3, user: { id: 88, login: 'other' } })
  initial.push(issue({ number: 101, state: 'closed' }))
  const gh = mock(initial)
  const info = await gh.run({ count: 10 })
  assert.equal(info.actions[0].action, 'closed')
  assert.equal(info.actions[0].number, 101)
  assert.deepEqual(gh.db, initial)
  assert.equal(gh.calls.length, 3)
})

test('正文或标题含人工修改、重复标记、写入前刚关闭，一律跳过', async () => {
  for (const initial of [
    [issue({ body: issue().body + '\n人工记录' })], [issue({ title: '编辑过' })],
    [issue(), issue({ number: 2 })]
  ]) {
    const gh = mock(initial)
    assert.equal((await gh.run({ count: 5 })).actions[0].action, 'conflict')
    assert.deepEqual(gh.db, initial)
  }
  const gh = mock([issue()])
  const report = await sync(entries({ count: 9 }), (method, url) =>
    url === route + '/1' ? issue({ state: 'closed' }) : gh.request(method, url))
  assert.equal(report.actions[0].action, 'conflict')
  assert.equal(report.writes, 0)
})

test('账号错误、分页失败时不写；写请求超时后不盲重试', async () => {
  await assert.rejects(sync(entries({}), async () => ({ ...user, login: 'other' })), /账号/)
  let writes = 0
  await assert.rejects(sync(entries({}), async (method, url) => {
    if (method !== 'GET') writes++
    if (url === '/user') return user
    if (url.endsWith('page=1')) return Array(100).fill(issue())
    throw Error('page failure')
  }), /page failure/)
  assert.equal(writes, 0)
  await assert.rejects(sync(entries({}, { kind: 'other' }), async (method, url) => {
    if (method === 'GET') return url === '/user' ? user : []
    writes++
    throw Error('timeout')
  }), /timeout/)
  assert.equal(writes, 1)
})

test('单轮最多十次写入，下轮可继续处理积压', async () => {
  const gh = mock()
  const batch = Array.from({ length: 12 }, (_, i) => ({ release: '1.3.' + i }))
  const first = await gh.run(...batch)
  assert.equal(first.writes, 10)
  assert.equal(first.actions.filter(a => a.action === 'deferred').length, 2)
  assert.equal((await gh.run(...batch)).writes, 2)
  assert.equal((await gh.run(...batch)).writes, 0)
  assert.equal(gh.db.length, 12)
})
