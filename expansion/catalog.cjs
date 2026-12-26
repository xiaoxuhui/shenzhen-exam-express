const fs=require('node:fs')
const warmup=require('./warmup.cjs')
const extend=require('./original.cjs')
const validate=require('./validate.cjs')
const ids='chinese math english physics chemistry history civics pe geo tech art'.split(' ')
const names='语文 数学 英语 物理 化学 历史 道德与法治 体育与健康 地理 信息科技 艺术'.split(' ')
const themes=['#de6044','#3378df','#9861ce','#138882','#4189b7','#b5712b','#bd527d','#398650','#208998','#5e67bc','#d06922']
function catalog({dev=false,audio=false,baseline=false,uncorrected=false}={}){
 const courses=ids.map((id,i)=>{
  const obj=JSON.parse(fs.readFileSync('subjects/'+id+'.json','utf8').replace(/^\uFEFF/,''))
  if(i<7){
   extend(id,obj.levels)
   obj.levels.forEach((l,j)=>{l.unit='基础热身';l.topics=warmup[id][j].split('|')})
   try{
    const levels=require('./'+id+'.cjs')
    validate(id,levels)
    obj.levels.push(...levels)
    if(!baseline){
     const more=require('../alignment/'+id+'.cjs')
     require('../alignment/check.cjs')(id,more,obj.levels)
     const task=require('../alignment/'+id+'.json')
     if(!task.title||!task.prompt||!task.example||!Array.isArray(task.criteria)||task.criteria.length<3)throw Error('缺少自评任务 '+id)
     obj.task=task
     obj.levels.push(...more)
    }
   }catch(e){
    if(!dev)throw e
    console.warn('预览跳过',id,e.message.slice(0,180))
   }
  }
  if(id==='english'&&audio){
   obj.levels=structuredClone(obj.levels)
   let index=0
   for(const q of obj.levels.flatMap(l=>l.qs)){
    if(q[4])q[5]='data:audio/wav;base64,'+fs.readFileSync('src/en'+(++index)+'.wav').toString('base64')
   }
   if(!dev&&index!==(baseline?10:15))throw Error('英语听力和录音数量不匹配')
  }
  return {id,i,name:names[i],color:themes[i],...obj}
 })
 return baseline||uncorrected?courses:require('../maintenance/corrections.cjs').applyCorrections(courses)
}
function stats(c){
 const qs=c.levels.flatMap(l=>l.qs)
 const varied=qs.filter(q=>q[6])
 return {levels:c.levels.length,base:qs.length,varied:varied.length,extra:varied.reduce((n,q)=>n+q[6].length,0)}
}
module.exports={ids,names,catalog,stats}
