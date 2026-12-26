const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs')
const {DatabaseSync}=require('node:sqlite')
const {randomUUID,createHash}=require('node:crypto')
const origin='https://pengcheng-express.xiaoxuhui84.chatgpt.site'
const release=require('../package.json').version
const sample={qid:'math-0-0',variant:0,release,kind:'unclear',note:'仅私下查看',nonce:randomUUID()}
const bytes=Buffer.from('package')
async function setup(){
 const db=new DatabaseSync(':memory:')
 db.exec(fs.readFileSync('feedback/drizzle/0000_reports.sql','utf8'))
 const DB={prepare:sql=>({bind:(...params)=>()=>({results:db.prepare(sql).all(...params)})}),batch:steps=>steps.map(run=>run())}
 const config={form:'<html>',versions:[release],maxVariant:{'math-0-0':2},apkName:'demo.apk',apkDigest:createHash('sha256').update(bytes).digest('hex')}
 const head=Object.entries(config).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';').join('')
 const worker=(await import('data:text/javascript;base64,'+Buffer.from(head+fs.readFileSync('feedback/worker.mjs','utf8')).toString('base64'))).default
 const send=(data,from=origin)=>worker.fetch(new Request(origin+'/api/report',{method:'POST',headers:{origin:from,'Content-Type':'application/json'},body:JSON.stringify(data)}),{DB})
 return {db,send,worker}
}
test('反馈原子去重、按变式汇总、私有说明不进入公开数据',async()=>{
 const {db,send}=await setup()
 for(const body of [sample,sample,{...sample,nonce:randomUUID()},{...sample,variant:2,nonce:randomUUID()}]){
  const response=await send(body)
  a.equal(response.status,200)
  a.deepEqual(await response.json(),{ok:true})
 }
 const rows=db.prepare('select * from feedback order by variant').all()
 a.deepEqual(rows.map(x=>x.count),[2,1])
 a.ok(!JSON.stringify(rows).includes(sample.note))
 a.equal(db.prepare('select count(*) n from submissions').get().n,3)
 db.exec('update submissions set submitted=0')
 await send({...sample,nonce:randomUUID()})
 a.equal(db.prepare('select count(*) n from submissions').get().n,1)
})
test('反馈拒绝无效字段、跨站请求、读表与额外数据',async()=>{
 const {worker,send,db}=await setup()
 for(const change of [{qid:'math-900-50'},{variant:3},{variant:0.5},{note:'x'.repeat(121)},{nonce:''},{name:'name'},{release:'0.0.0'},{kind:'test'}]){
  a.equal((await send({...sample,...change})).status,400)
 }
 a.equal((await send(sample,'https://example.org')).status,403)
 a.equal((await send({...sample,note:'x'.repeat(4096)})).status,413)
 a.equal((await worker.fetch(new Request(origin+'/api/report'),{})).status,405)
 a.equal((await worker.fetch(new Request(origin+'/submissions'),{})).status,404)
 a.equal(db.prepare('select count(*) n from feedback').get().n,0)
 for(let i=0;i<100;i++)a.equal((await send({...sample,nonce:randomUUID()})).status,200)
 a.equal((await send(sample)).status,429)
})
test('固定下载入口仅返回匹配发布摘要的安装包',async()=>{
 const {worker}=await setup()
 const get=b=>worker.fetch(new Request(origin+'/exam-express.apk'),{ASSETS:{fetch:()=>new Response(b)}})
 a.equal((await get('invalid')).status,503)
 const response=await get(bytes)
 a.equal(response.status,200)
 a.match(response.headers.get('Content-Disposition'),/attachment/)
 a.deepEqual(Buffer.from(await response.arrayBuffer()),bytes)
 const java=fs.readFileSync('android/src/com/xiaoxuhui/examexpress/MainActivity.java','utf8')
 a.ok(java.includes(new URL(origin).host)&&java.includes('"/feedback".equals(uri.getEncodedPath())'))
 a.ok(fs.readFileSync('index.html','utf8').includes('REPORT_ORIGIN="'+origin+'", GAME_VERSION="'+release+'"'))
})
test('导入移除一次上线联调，不漏掉同一道题随后的真实报告',()=>{
 const normalize=require('../maintenance/import.cjs')
 const record={qid:'math-0-0',variant:1,release:'1.3.0',kind:'other',count:1,updated_at:1798260531}
 a.deepEqual(normalize([record]),[])
 a.deepEqual(normalize([{...record,count:2,note:'private'}]),[record])
 const another={...record,release:'1.3.1'}
 a.deepEqual(normalize([another]),[another])
})
