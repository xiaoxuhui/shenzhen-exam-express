'use strict'
const a=require('node:assert/strict')
const {variants}=require('../expansion/kit.cjs')
const {check}=require('../src/core.js')
const valid='chinese math english physics chemistry history civics'.split(' ')
function inspect(id,levels,previous=[]){
 a.ok(valid.includes(id))
 a.ok(levels.length>0)
 const titles=new Set(previous.map(l=>l.title))
 const seen=new Set(previous.flatMap(l=>l.qs.flatMap(q=>variants(q).map(r=>r[1]))))
 const errors=[]
 let extra=0
 levels.forEach(({unit,title,topics,tip,qs},i)=>{
  const where=id+' '+(37+i)+' '+title
  try{
   a.ok(unit?.trim()&&title?.trim()&&tip?.trim(),'缺少单元、关名或速记')
   a.ok(!titles.has(title),'重复关名')
   titles.add(title)
   a.equal(topics.length,5,'每题一个考点')
   a.ok(topics.every(t=>t.trim()))
   a.equal(qs.length,5,'每关 5 题')
   a.ok(new Set(qs.map(q=>q[0])).size>=2,'同关至少两种题型')
  }catch(e){errors.push(where+' '+e.message)}
  qs.forEach((q,j)=>{
   const forms=variants(q)
   extra+=forms.length-1
   forms.forEach(([t,p,items,e],k)=>{
    try{
     a.ok(forms.length===1||forms.length>=3,'换数至少三组')
     if(id==='english'&&i===0){
      a.equal(q[4],require('./english-audio.json')[j])
      a.ok(q[4]?.trim()&&!q[5]&&forms.length===1)
     }else a.ok(!q[4]&&!q[5],'非听力题不应携带录音')
     a.ok('smof'.split('').includes(t)&&t===q[0])
     a.ok([p,e,...items].every(x=>typeof x==='string'&&x.trim()&&!/NaN|undefined|Infinity|\d\.\d{10}/.test(x)),'空值或非法数字')
     a.ok(!seen.has(p.trim()),'题干重复 '+p)
     seen.add(p.trim())
     a.ok(t==='o'?items.length>=3&&items.length<=5:t==='f'?items.length>0:items.length===4,'选项数')
     if(t!=='f')a.equal(new Set(items.map(s=>s.normalize('NFKC').trim().replaceAll('−','-'))).size,items.length,'选项重复 '+items)
     a.ok(check([t,p,items,e],t==='f'?items[0]:t==='m'?[0,1]:t==='s'?[0]:items.map((_,i)=>i)))
    }catch(err){errors.push(where+' 第'+(j+1)+'题 第'+(k+1)+'组 '+err.message)}
   })
  })
 })
 if(errors.length)throw Error(errors.join('\n'))
 return {id,levels:levels.length,base:levels.length*5,extra}
}
module.exports=inspect
if(require.main===module){
 const ids=process.argv.slice(2)
 const courses=require('../expansion/catalog.cjs').catalog({baseline:true})
 for(const id of ids.length?ids:valid){
  a.ok(valid.includes(id))
  console.log(inspect(id,require('./'+id+'.cjs'),courses.find(c=>c.id===id).levels.slice(0,36)))
 }
}
