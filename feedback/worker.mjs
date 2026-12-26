// The build injects form, versions, maxVariant, apkName and apkDigest as constants.
const kinds=new Set(['answer','unclear','solution','media','scope','other'])
const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}
const reply=status=>Response.json({ok:status===200},{status,headers})
async function report(request,db,origin){
 if(request.method!=='POST')return reply(405)
 if(request.headers.get('origin')!==origin||request.headers.get('content-type')?.split(';')[0]!=='application/json')return reply(403)
 if(Number(request.headers.get('content-length'))>2048)return reply(413)
 let data
 try{
  const reader=request.body.getReader()
  let size=0,content=''
  const decoder=new TextDecoder('utf-8',{fatal:true})
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   size+=value.length
   if(size>2048){await reader.cancel();return reply(413)}
   content+=decoder.decode(value,{stream:true})
  }
  data=JSON.parse(content+decoder.decode())
 }catch{return reply(400)}
 if(!data||Object.keys(data).sort().join()!=='kind,nonce,note,qid,release,variant')return reply(400)
 const {qid,variant,release,kind,note,nonce}=data
 if(typeof qid!=='string'||!Object.hasOwn(maxVariant,qid)||!Number.isInteger(variant)||variant<0||
   variant>maxVariant[qid]||!versions.includes(release)||!kinds.has(kind)||
   typeof note!=='string'||note.length>120||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(note)||
   typeof nonce!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(nonce))return reply(400)
 const now=Math.floor(Date.now()/1000)
 const sql=(query,...params)=>db.prepare(query).bind(...params)
 // D1 batches are transactional. Only increment if the previous insert was new.
 const result=await db.batch([
  sql('DELETE FROM submissions WHERE submitted < ?',now-30*86400),
  sql('INSERT OR IGNORE INTO submissions (nonce,submitted,qid,variant,release,kind,note) SELECT ?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM submissions WHERE submitted>?) < 100',nonce,now,qid,variant,release,kind,note.trim(),now-60),
  sql('INSERT INTO feedback (qid,variant,release,kind,count,updated_at) SELECT ?,?,?,?,1,? WHERE changes()=1 ON CONFLICT(qid,variant,release,kind) DO UPDATE SET count=count+1, updated_at=excluded.updated_at',qid,variant,release,kind,now),
  sql('SELECT 1 AS present FROM submissions WHERE nonce=?',nonce)
 ])
 return reply(result[3].results.length?200:429)
}
async function download(request,env){
 let file=env.ASSETS&&await env.ASSETS.fetch(new URL('/'+apkName,request.url))
 if(!file?.ok)file=await fetch('https://github.com/xiaoxuhui/shenzhen-exam-express/releases/download/v'+versions.at(-1)+'/'+apkName,{redirect:'follow'})
 if(!file.ok)return reply(503)
 const bytes=await file.arrayBuffer()
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
 if(digest!==apkDigest)return reply(503)
 return new Response(request.method==='HEAD'?null:bytes,{headers:{...headers,'Content-Type':'application/vnd.android.package-archive','Content-Disposition':'attachment; filename="'+apkName+'"','Content-Length':String(bytes.byteLength)}})
}
export default {
 async fetch(request,env){
  const {pathname,origin}=new URL(request.url)
  try{
   if(pathname==='/api/report')return await report(request,env.DB,origin)
   if(!['HEAD','GET'].includes(request.method))return reply(405)
   if(pathname==='/exam-express.apk')return await download(request,env)
   if(pathname==='/feedback')return new Response(request.method==='HEAD'?null:form,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}})
   if(pathname==='/')return new Response(request.method==='HEAD'?null:'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>鹏城闯关号</title><body style="font:18px/2 system-ui;margin:12vh auto;width:min(88%,34em);color:#173855;background:#f9f6ee"><h1>鹏城闯关号</h1><p>深圳中考复习小游戏 · 安卓手机和平板</p><p><a style="background:#06655b;color:white;padding:12px 20px;border-radius:12px" href="/exam-express.apk">下载安卓安装包 v'+versions.at(-1)+'</a></p><p>安装后可以离线答题。想反馈问题，请在相应题目下方点「反馈这道题」。</p></body></html>',{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
   return reply(404)
  }catch{return reply(503)}
 }
}
