const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs')
const {catalog,stats}=require('../expansion/catalog.cjs')
const {check,empty,questionAt,variantAt,turnPage}=require('../src/core')
const targets=require('./targets.json')
const baseline=require('./baseline.json')
const courses=catalog(),sources=catalog({uncorrected:true})
const size=Object.values(targets).reduce((sum,n)=>sum+n,0)
for(const c of courses)test(c.name+' 原题保留、单元覆盖、变式与审核',()=>{
 const original=JSON.parse(fs.readFileSync('subjects/'+c.id+'.json','utf8'))
 const core=c.i<7
 a.equal(c.levels.length,targets[c.id])
 const old=sources[c.i].levels.slice(0,core?36:6)
 a.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(old)).digest('hex'),baseline[c.id])
 if(!core)a.deepEqual(old,original.levels)
 else{
  a.match(fs.readFileSync('review/v2/'+c.id+'.md','utf8'),/修订/)
  a.equal(new Set(old.slice(6).map(l=>l.unit)).size,6)
  a.ok(c.levels.length>36)
  const audit=fs.readFileSync('docs/对标/'+c.id+'.md','utf8')
  a.ok(new Set(audit.match(/202[3-6]/g)).size>=2)
  a.ok((audit.match(/https?:\/\//g)||[]).length>=3)
  a.match(fs.readFileSync('review/v3/'+c.id+'.md','utf8'),/修订/)
  a.ok(c.task.title&&c.task.prompt&&c.task.criteria.length>=3&&c.task.example)
 }
 const science=['math','physics','chemistry'].includes(c.id)
 if(science)a.ok(stats(c).varied>=20)
 const all=new Set()
 for(const [i,l] of c.levels.entries()){
  a.equal(l.qs.length,5)
  for(const [j,q] of l.qs.entries()){
   if(i<6)a.deepEqual(old[i].qs[j].slice(0,4),original.levels[i].qs[j].slice(0,4))
   const ref=c.id+'-'+i+'-'+j,d=empty(),count=(q[6]?.length||0)+1
   const seen=new Set()
   for(let k=0;k<count;k++){
    const index=variantAt(d,ref,q)
    a.equal(index,k)
    const row=questionAt(q,index)
    const [t,p,items,e]=row
    a.ok(!all.has(p+(q[4]||'')),p)
    all.add(p+(q[4]||''))
    a.ok(!seen.has(p))
    seen.add(p)
    a.ok(!/NaN|undefined|Infinity|\d\.\d{10}/.test([p,...items,e].join(' ')),p)
    a.equal(t,q[0])
    if(t!=='f')a.equal(new Set(items).size,items.length,p)
    a.ok(check(row,t==='f'?items[0]:t==='m'?[1,0]:t==='s'?[0]:items.map((_,n)=>n)))
    a.ok(!check(row,t==='f'?'':t==='m'?[0,2]:t==='s'?[3]:[1,0]))
    turnPage(d,ref,q,true)
    a.equal(variantAt(d,ref,q,true),k)
   }
   a.equal(variantAt(d,ref,q),0)
  }
 }
})
test('11 科与发布清单逐科一致，保留 1380 道旧题，不计换数',()=>{
 a.equal(courses.length,11)
 a.equal(courses.reduce((n,c)=>n+stats(c).base,0),size*5)
 a.equal(courses.reduce((n,c)=>n+c.levels.length,0),size)
})

test('听力原文与已录制的音频一一匹配',()=>{
 const records=require('../src/listening.json')
 const clips=courses.find(c=>c.id==='english').levels.flatMap(l=>l.qs).filter(q=>q[4])
 a.equal(clips.length,15)
 for(const [i,q] of clips.entries()){
  a.equal(records[i].text,q[4])
  const file=fs.readFileSync('src/en'+(i+1)+'.wav')
  a.equal(require('node:crypto').createHash('sha256').update(file).digest('hex'),records[i].sha256)
 }
})

test('自动生成的知识点索引与关卡同步',()=>{
 const makeIndex=require('../expansion/index.cjs')
 a.equal(fs.readFileSync('docs/知识点索引.md','utf8').replaceAll('\r\n','\n'),makeIndex(courses))
})

test('七科逐题清单、汇总与正式题库一致',()=>{
 const files=require('../alignment/report.cjs')(courses)
 a.equal(Object.keys(files).length,8)
 for(const [name,content] of Object.entries(files)){
  a.equal(fs.readFileSync('docs/对标/'+name,'utf8').replaceAll('\r\n','\n'),content)
 }
})
