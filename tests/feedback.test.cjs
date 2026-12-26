const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const base='https://38.47.238.74/pengcheng'
const old='https://pengcheng-express.xiaoxuhui84.chatgpt.site'
const read=file=>fs.readFileSync(file,'utf8')
test('网页、安卓、旧表单指向同一自有服务器，无反馈外链',()=>{
 const html=read('index.html'),java=read('android/src/com/xiaoxuhui/examexpress/MainActivity.java')
 a.ok(java.includes(base+'/api/report'))
 a.ok(html.includes('REPORT_ORIGIN="'+base+'", GAME_VERSION="'+require('../package.json').version+'"'))
 a.ok(read('feedback/form.html').includes("fetch('/pengcheng/api/report'"))
 for(const src of [java,html,read('src/report.js')]){
  a.ok(!src.includes(old))
  a.doesNotMatch(src,/issues\/new|examBackupUrl/)
 }
})
test('发往服务器的负载只有六个允许字段，未确认落库时不报成功',async()=>{
 const ctx={window:{},REPORT_ORIGIN:base,AbortController,setTimeout,clearTimeout}
 vm.runInNewContext(read('src/report.js'),ctx)
 const data={qid:'math-0-0',variant:0,kind:'answer',release:'1.3.1',nonce:crypto.randomUUID(),note:'测试'}
 for(const outcome of ['offline','html','false','ok']){
  ctx.fetch=async(url,o)=>{
   a.equal(url,base+'/api/report')
   a.deepEqual(JSON.parse(o.body),data)
   a.equal(o.credentials,'omit')
   a.equal(o.redirect,'error')
   if(outcome==='offline')throw Error()
   return outcome==='html'?new Response('<title>oops</title>'):Response.json({ok:outcome==='ok'})
  }
  const result=await ctx.window.sendExamFeedback({...data,score:10,name:'x'})
  a.equal(result.ok,outcome==='ok')
 }
})
test('历史入口只做跳转，不能继续向旧库提交',async()=>{
 const worker=(await import('../feedback/worker.mjs')).default
 for(const path of ['feedback','exam-express.apk']){
  const r=await worker.fetch(new Request(old+'/'+path))
  a.equal(r.status,302)
  a.equal(r.headers.get('location'),base+'/'+path)
 }
 a.equal((await worker.fetch(new Request(old+'/api/report',{method:'POST'}))).status,410)
})
test('公开入口不提供收件箱读取功能',()=>{
 const config=read('feedback/openresty.inc')
 a.match(config,/OPTIONS\|POST/)
 a.match(config,/127\.0\.0\.1:18741/)
 a.doesNotMatch(config,/sqlite|\/var\/lib/)
 a.match(read('feedback/pengcheng-feedback.service'),/StateDirectoryMode=0700/)
})
