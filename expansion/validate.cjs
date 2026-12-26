'use strict'
const {variants}=require('./kit.cjs')
const {check}=require('../src/core.js')
const assert=require('node:assert/strict')
function validate(id,levels=require('./'+id+'.cjs')){
 const err=[],titles=new Set(),units=new Set(),kinds=new Set(),questions=new Set()
 let varied=0,extras=0
 function test(tag,fn){try{fn()}catch(e){err.push(tag+' '+e.message.slice(0,170))}}
 test(id,()=>assert.equal(levels.length,30))
 levels.forEach(({unit,title,topics,tip,qs},i)=>{
  const tag=(i+1)+' '+title
  test(tag,()=>{
   assert.ok(unit&&title&&tip&&topics.length>=3&&topics.every(Boolean),'单元、知识点或提示缺失')
   assert.ok(!titles.has(title),'关名重复')
   assert.equal(qs.length,5)
   assert.ok(new Set(qs.map(q=>q[0])).size>=2,'每关至少两种题型')
   assert.equal(unit,levels[i-i%5].unit,'每5关同一单元')
  })
  titles.add(title);units.add(unit)
  qs.forEach((q,j)=>{
   const vs=variants(q)
   kinds.add(q[0])
   if(vs.length>1){
    varied++;extras+=vs.length-1
    test(tag+'-'+(j+1),()=>assert.ok(vs.length>=3,'换数至少三组'))
   }
   vs.forEach(([t,p,c,e],z)=>test(tag+'-'+(j+1)+'#'+z,()=>{
    assert.ok(['s','m','o','f'].includes(t)&&t===q[0])
    assert.ok([p,e,...c].every(x=>typeof x==='string'&&x.trim()&&!/NaN|undefined|Infinity|\d\.\d{10}/.test(x)),p+' 有无效数据')
    assert.ok(!questions.has(p),'题干重复 '+p)
    questions.add(p)
    assert.ok(t==='f'?c.length>0:t==='o'?c.length>=3&&c.length<=5:c.length===4)
    if(t!=='f')assert.equal(new Set(c.map(x=>x.normalize('NFKC').trim())).size,c.length,'选项重复 '+c)
    assert.ok(check([t,p,c,e],t==='f'?c[0]:t==='s'?[0]:t==='m'?[1,0]:c.map((_,i)=>i)))
   }))
  })
 })
 test(id,()=>{assert.equal(units.size,6);assert.ok(kinds.size>=3)})
 if(err.length)throw Error(err.join('\n'))
 return {id,levels:levels.length,base:levels.length*5,varied,extras}
}
module.exports=validate
if(require.main===module)for(const id of process.argv.slice(2))console.log(validate(id))
