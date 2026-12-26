'use strict'
const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')
const {check} = require('../src/core.js')
const ledger = path.join(__dirname, 'corrections.json')
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const read = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
const normalize = s => s.normalize('NFKC').trim().replaceAll('−', '-')

function ensure(ok, message) {
  if (!ok) throw Error(message)
}
function fields(obj, allowed) {
  ensure(obj && typeof obj === 'object' && !Array.isArray(obj) &&
    Object.keys(obj).every(k => allowed.includes(k)), '字段不在允许范围内')
}
function plain(s, max = 1200, lineCount = 1) {
  ensure(typeof s === 'string' && s.trim().length && s.length <= max, '文字为空、过长或类型错误')
  const lines = s.split('\n')
  ensure(lines.length === lineCount && lines.every(line => line.trim()), '请保留原来的分段数，段落不能为空')
  const text = s.normalize('NFKC')
  const link = /\/\/|(?:https?|javascript|vbscript|data|file|mailto|tel|intent)\s*:|(?:^|[^a-z0-9])(?:www\.|(?:[a-z0-9-]+\.)+[a-z]{2,}\b)/i
  const script = /\bon[a-z]+\s*=|\b(?:eval|alert|fetch|require|import|function|setTimeout|setInterval)\s*\(|&#?\w+;|<[^<>]*>/i
  ensure(!/[<\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(lines.join('')) && !link.test(text) && !script.test(text),
    '只接受纯文本，禁止链接、脚本、标记和控制符')
}
function agent(id) {
  ensure(typeof id === 'string' && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(id), '请使用独立 agent 的标识')
  return id.toLowerCase()
}
function locate(courses, qid, variant) {
  ensure(typeof qid === 'string' && /^[a-z]+-(0|[1-9]\d*)-[0-4]$/.test(qid), 'qid 错误')
  const [id, level, index] = qid.split('-')
  const course = courses.findIndex(c => c.id === id)
  const q = courses[course]?.levels[level]?.qs[index]
  ensure(Array.isArray(q), '题号不存在')
  ensure(Number.isSafeInteger(variant) && variant >= 0, '变式编号错误')
  const row = variant === 0 ? q : q[6]?.[variant - 1]
  ensure(Array.isArray(row) && row[0] === q[0], '变式不存在或题型不匹配')
  const current = row.slice(0, 4)
  const audioText = q[4] || null
  const before = hash([qid, variant, current, audioText])
  return {course, level, index, q, current, audioText, before}
}
function inspect(courses, qid, variant) {
  const {current, audioText, before} = locate(courses, qid, variant)
  return {qid, variant, before, current, audioText}
}
function revise(current, changes) {
  fields(changes, ['prompt', 'items', 'explanation'])
  const [t, p, items, e] = current
  if ('prompt' in changes) plain(changes.prompt, 1200, p.split('\n').length)
  if ('explanation' in changes) plain(changes.explanation)
  if ('items' in changes) {
    ensure(Array.isArray(changes.items), '答案应为数组')
    for (const item of changes.items) plain(item, t === 'f' ? 120 : 400)
  }
  const values = changes.items ?? items
  const next = [t, changes.prompt ?? p, values.slice(), changes.explanation ?? e]
  ensure(JSON.stringify(current) !== JSON.stringify(next), '未改动题目')
  ensure(['s','m','f','o'].includes(t) && (t === 'f' ? values.length > 0 && values.length <= 20 :
    t === 'o' ? values.length === items.length && values.length >= 3 && values.length <= 5 :
    values.length === 4), '题型或选项数量错误')
  ensure([next[1], ...values, next[3]].every(x => typeof x === 'string' && x.trim() &&
    !/NaN|undefined|Infinity|\d\.\d{10}/.test(x)), '题目内容无效')
  if (t !== 'f') ensure(new Set(values.map(normalize)).size === values.length, '重复选项')
  ensure(check(next, t === 'f' ? values[0] : t === 's' ? [0] : t === 'm' ? [0,1] :
    values.map((_, i) => i)), '判分校验失败')
  return next
}

// Stage changes on copied paths. Expansion levels may belong to the require cache.
function stage(courses, rows, preview) {
  ensure(Array.isArray(rows), '更正清单应为数组')
  const result = courses.slice(), reports = [], seen = new Set()
  for (const row of rows) {
    try {
      fields(row, ['issue', 'qid', 'variant', 'before', 'changes', 'reason', 'author', 'review'])
      const {issue, qid, variant, before, changes, reason, author, review} = row
      ensure(Number.isSafeInteger(issue) && issue > 0, '缺少有效的 Issue 编号')
      const key = [issue, qid, variant].join('/')
      ensure(!seen.has(key), '同一 Issue 重复更正同一道题')
      seen.add(key)
      plain(reason)
      const writer = agent(author)
      const {course, level, index, q, current, audioText, before: actual} = locate(result, qid, variant)
      ensure(before === actual, '原题指纹不符，请重新核对当前题目')
      const next = revise(current, changes)
      const digest = hash([issue, qid, variant, before, next, reason, author])
      if (!preview || 'review' in row) {
        ensure(review, '缺少独立审核记录')
        fields(review, ['reviewer', 'evidence', 'digest'])
        ensure(agent(review.reviewer) !== writer, '作者不能自审')
        plain(review.evidence)
        ensure(review.digest === digest, '审核指纹不符，请重新独立审核')
      }
      const levels = result[course].levels.slice(), qs = levels[level].qs.slice()
      const updated = q.slice()
      if (variant === 0) updated.splice(0, 4, ...next)
      else {
        updated[6] = q[6].slice()
        updated[6][variant - 1] = next
      }
      qs[index] = updated
      levels[level] = {...levels[level], qs}
      result[course] = {...result[course], levels}
      if (next[1] !== current[1]) {
        const same = levels.flatMap(l => l.qs).filter(other => (other[4] || null) === audioText)
          .flatMap(other => [other, ...(other[6] || [])]).filter(r => normalize(r[1]) === normalize(next[1]))
        ensure(same.length === 1, '题干重复')
      }
      reports.push({issue, qid, variant, current, next, audioText, reason, author, digest, reviewed: !!review})
    } catch (error) {
      throw Error('更正清单第 ' + (reports.length + 1) + ' 条，' + error.message)
    }
  }
  return {result, reports}
}
function applyCorrections(courses, rows = read(ledger)) {
  const {result} = stage(courses, rows, false)
  result.forEach((c, i) => { courses[i] = c })
  return courses
}
function previewCorrections(courses, drafts) {
  return stage(courses, drafts, true).reports
}
module.exports = {applyCorrections, inspect, previewCorrections}

if (require.main === module) {
  try {
    const [cmd, ...args] = process.argv.slice(2)
    const courses = require('../expansion/catalog.cjs').catalog()
    let output
    if (cmd === 'inspect' && args.length === 2 && /^(0|[1-9]\d*)$/.test(args[1])) {
      output = inspect(courses, args[0], Number(args[1]))
    } else if (cmd === 'preview' && args.length === 1) {
      output = previewCorrections(courses, read(args[0]))
    } else if (cmd === 'check' && args.length === 0) {
      output = {approved: read(ledger).length}
    } else throw Error('用法 node maintenance/corrections.cjs inspect <qid> <variant> | preview <draft.json> | check')
    console.log(JSON.stringify(output, null, 2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}

