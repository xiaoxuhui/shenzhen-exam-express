'use strict'
// A request contains only independently reviewed changes to the public question bank.
const fs=require('node:fs'), assert=require('node:assert/strict')
const {inspect,previewCorrections}=require('./corrections.cjs')
const {catalog}=require('../expansion/catalog.cjs')
const read=p=>fs.readFileSync(p,'utf8')
const update=(p,from,to)=>{
 const text=read(p)
 assert(text.includes(from),p)
 fs.writeFileSync(p,text.replaceAll(from,to))
}
function prepare(req) {
 const courses=catalog(), rows=[]
 assert.deepEqual(Object.keys(req).sort(),['base','changes','mode'])
 assert.equal(req.base,require('../package.json').version)
 assert.equal(req.mode,'release')
 assert(Array.isArray(req.changes)&&req.changes.length>0&&req.changes.length<=20)
 const seen=new Set()
 for(const r of req.changes) {
  assert.deepEqual(Object.keys(r).sort(),['after','author','before','evidence','issue','qid','reason','reviewer','variant'])
  const {issue,qid,variant,reason,author,reviewer,evidence}=r
  assert(!seen.has(qid));seen.add(qid)
  const original=inspect(courses,qid,variant)
  assert.equal(original.audioText,null)
  assert.deepEqual(r.before,original.current)
  assert.equal(r.after.length,4)
  assert.equal(r.after[0],r.before[0])
  const changes={prompt:r.after[1],items:r.after[2],explanation:r.after[3]}
  rows.push({issue,qid,variant,reason,author,before:original.before,changes})
  const report=previewCorrections(courses,rows).at(-1)
  assert.deepEqual(report.next,r.after)
  rows.at(-1).review={reviewer,evidence,digest:report.digest}
 }
 assert(previewCorrections(courses,rows).every(x=>x.reviewed))
 return rows
}
function apply(req) {
 const rows=prepare(req)
 const ledger='maintenance/corrections.json'
 const prior=JSON.parse(read(ledger))
 fs.writeFileSync(ledger,JSON.stringify([...prior,...rows],null,2)+'\n')
 const old=req.base
 assert(/^\d+\.\d+\.\d+$/.test(old))
 const next=old.replace(/\d+$/,n=>String(+n+1))
 update('package.json','"version": "'+old+'"','"version": "'+next+'"')
 const code=read('android/build.ps1').match(/^\$versionCode = (\d+)$/m)
 assert(code)
 update('android/build.ps1',code[0],'$versionCode = '+(+code[1]+1))
 update('README.md','v'+old,'v'+next)
 return next
}
if(require.main===module)console.log(apply(JSON.parse(read(process.argv[2]))))
module.exports={prepare}
