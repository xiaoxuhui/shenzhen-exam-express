'use strict'
const {test} = require('node:test')
const a = require('node:assert/strict')
const {applyCorrections, inspect, previewCorrections} = require('../maintenance/corrections.cjs')

function sample() {
  const q = ['s','题干一',['甲','乙','丙','丁'],'原解析','听力文本','audio',
    [['s','换数题',['1','2','3','4'],'换数解析']]]
  const fill = ['f','题干二',['12'],'填空解析']
  return [{id:'math', levels:[{title:'第一关', qs:[q, fill]}]}]
}
function draft(c, variant = 0, changes = {explanation:'新解析'}, qid = 'math-0-0') {
  const {before} = inspect(c, qid, variant)
  return {qid, variant, changes, before, issue:3, author:'author-1', reason:'补充计算步骤'}
}
function reviewed(c, d) {
  const [{digest}] = previewCorrections(c, [d])
  return {...d, review:{reviewer:'reviewer-1', evidence:'逐个核对选项并独立复算', digest}}
}
test('预览不会改动题库，发布要求独立审核并绑定本次改动', () => {
  const c = sample(), d = draft(c)
  const row = reviewed(c, d)
  a.deepEqual(c, sample())
  a.throws(() => applyCorrections(c, [d]), /独立审核/)
  for (const patch of [{reviewer:'AUTHOR-1'}, {digest:''}, {evidence:' '}, {url:'链接'}]) {
    a.throws(() => applyCorrections(c, [{...row, review:{...row.review, ...patch}}]))
  }
  for (const patch of [{reason:'另一个理由'}, {issue:5}, {changes:{explanation:'另一份解析'}}]) {
    a.throws(() => applyCorrections(c, [{...row, ...patch}]), /审核指纹/)
  }
  a.deepEqual(c, sample())
})
test('按变式精确更正，保留其他题、顺序、音频及缓存的原数据', () => {
  const c = sample(), original = c[0]
  const change = {prompt:'新的换数题', items:['2','1','3','4'], explanation:'重新计算'}
  const base = reviewed(c, draft(c)), variant = reviewed(c, draft(c, 1, change))
  const fill = reviewed(c, draft(c, 0, {items:['12','十二']}, 'math-0-1'))
  a.equal(applyCorrections(c, [base, variant, fill]), c)
  const expected = sample(), [q,f] = expected[0].levels[0].qs
  q[3] = '新解析'
  q[6][0] = ['s',change.prompt,change.items,change.explanation]
  f[2] = ['12','十二']
  a.deepEqual(c, expected)
  a.deepEqual(original, sample()[0])
})
test('过期、重复和不存在的目标均失败，整批回滚，允许以新指纹继续修订', () => {
  const c = sample(), row = reviewed(c, draft(c))
  a.throws(() => applyCorrections(c, [row,row]), /重复更正/)
  a.throws(() => applyCorrections(c, [row,{...row, issue:4}]), /原题指纹/)
  for (const patch of [{qid:'math-1-0'}, {qid:'math-00-0'}, {variant:-1}, {variant:2}, {variant:'0'}]) {
    a.throws(() => previewCorrections(c, [{...row, ...patch}]))
  }
  a.deepEqual(c, sample())
  const later = applyCorrections(sample(), [row])
  const d = {...draft(later, 0, {prompt:'题干更清楚'}), issue:4}
  const next = reviewed(later, d)
  applyCorrections(c, [row, next])
  a.equal(inspect(c, 'math-0-0', 0).current[1], '题干更清楚')
})
test('拒绝无效内容、脚本、链接、越权字段、重复题干和无效答案', () => {
  const c = sample()
  const invalid = [{}, {type:'f'}, {audioText:'替换'}, {prompt:'换数题'}, {prompt:' '},
    {items:['1','2']}, {items:['1','１','3','4']}, {items:null}, {explanation:'NaN'},
    ...['<img src=x>', 'javascript:alert(1)', 'example.com', 'https://x', '//host',
      'onerror=alert(1)', 'a\u202Eb'].map(prompt => ({prompt}))]
  for (const changes of invalid) a.throws(() => previewCorrections(c, [draft(c,0,changes)]))
  for (const patch of [{issue:0},{reason:''},{author:''},{command:'echo hi'}]) {
    a.throws(() => previewCorrections(c, [{...draft(c), ...patch}]))
  }
})

test('真实题库加载时拒绝待审记录，基线和下次加载不受影响', t => {
  const fs = require('node:fs')
  const {catalog} = require('../expansion/catalog.cjs')
  const file = require.resolve('../maintenance/corrections.json')
  const original = catalog({uncorrected:true})
  const d = draft(original, 0, {explanation:'演练解析'}, 'math-6-0')
  const read = fs.readFileSync
  let rows = [d]
  t.mock.method(fs, 'readFileSync', (p, ...args) => p === file ? JSON.stringify(rows) : read(p, ...args))
  a.throws(() => catalog(), /缺少独立审核/)
  rows = [reviewed(original, d)]
  a.equal(inspect(catalog({audio:true}), d.qid, 0).current[3], '演练解析')
  rows = []
  for (const opts of [{}, {baseline:true}, {uncorrected:true}]) {
    a.equal(inspect(catalog(opts), d.qid, 0).before, d.before)
  }
})

test('填空的每个可接受答案均须符合输入框 120 个 UTF-16 代码单元上限', () => {
  const c = sample()
  const answer = '甲'.repeat(118) + '📝'
  const fill = items => draft(c, 0, {items}, 'math-0-1')
  a.doesNotThrow(() => previewCorrections(c, [fill([answer])]))
  a.throws(() => previewCorrections(c, [fill([answer + '乙'])]), /过长/)
  a.throws(() => previewCorrections(c, [fill(['12', answer + '乙'])]), /过长/)
})
test('英语阅读题保留原分段，单行题和其他字段禁止换行', () => {
  const c = require('../expansion/catalog.cjs').catalog({uncorrected:true})
  const id = 'english-39-0'
  const current = inspect(c, id, 0).current[1]
  const prompt = current + ' Choose one.'
  const amend = changes => draft(c, 0, changes, id)
  a.ok(current.includes('\n'))
  for (const bad of [current.replace('\n',' '), prompt + '\nExtra', '\nQuestion?',
    current.replace('\n','\r\n'), prompt + '\t', prompt + '\u2028', prompt + '\u2029']) {
    a.throws(() => previewCorrections(c, [amend({prompt:bad})]))
  }
  a.throws(() => previewCorrections(c, [amend({explanation:'第一行\n第二行'})]))
  a.throws(() => previewCorrections(c, [draft(c, 0, {prompt:'第一行\n第二行'})]))
  applyCorrections(c, [reviewed(c, amend({prompt}))])
  a.equal(inspect(c, id, 0).current[1], prompt)
})
