const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs')
const {check}=require('../src/core')
const ids='chinese math english physics chemistry history civics pe geo tech art'.split(' ')
for(const id of ids) test(id,()=>{
 const s=JSON.parse(fs.readFileSync('subjects/'+id+'.json','utf8').replace(/^\uFEFF/,''))
 a.ok(s.game&&s.intro); a.equal(s.levels.length,6)
 const titles=new Set(),kinds=new Set(),prompts=new Set()
 for(const l of s.levels){
  a.ok(l.title&&l.tip);titles.add(l.title)
  const local=new Set()
  a.equal(l.qs.length,5)
  for(const q of l.qs){
   const [t,p,c,e,speech]=q
   a.ok(['s','m','o','f'].includes(t));kinds.add(t);local.add(t);prompts.add(p+(speech||''))
   a.ok(p&&e&&c.length>0&&c.every(x=>typeof x==='string'&&x.trim()))
   a.ok(!speech||id==='english'&&typeof speech==='string')
   if(t!=='f')a.equal(new Set(c).size,c.length)
   if(t==='m'||t==='s')a.equal(c.length,4)
   if(t==='o')a.ok(c.length>=3&&c.length<=5)
   a.ok(check(q,t==='f'?c[0]:t==='s'?[0]:t==='m'?[1,0]:c.map((_,i)=>i)))
  }
  a.ok(local.size>=2,l.title)
 }
 a.ok(kinds.size>=3);a.equal(prompts.size,30);a.equal(titles.size,6)
 a.match(fs.readFileSync('review/'+id+'.md','utf8'),/修订/)
})

