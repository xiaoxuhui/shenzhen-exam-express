function empty(){return {stars:{},runs:{},wrong:[],last:null}}
function readSave(raw,ids){
 try{
  const d=JSON.parse(raw)
  const line=k=>typeof k==='string'&&/^[a-z]+-[0-5]$/.test(k)&&ids.includes(k.split('-')[0])
  const int=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n
  const record=x=>x&&Object.getPrototypeOf(x)===Object.prototype
  if(!record(d)||!record(d.stars)||!record(d.runs)||!Array.isArray(d.wrong)||
    !(d.last===null||line(d.last))||
    d.wrong.some(k=>typeof k!=='string'||!/-[0-4]$/.test(k)||!line(k.slice(0,-2)))||
    Object.entries(d.stars).some(([k,s])=>!line(k)||!int(s,3)||!s)||
    Object.entries(d.runs).some(([k,r])=>!line(k)||!int(r.seen,5)||!int(r.hits,r.seen)||
      !Array.isArray(r.todo)||!r.todo.length||r.todo.some(i=>!int(i,4))||new Set(r.todo).size!==r.todo.length)
  )return empty()
  return d
 }catch{return empty()}
}
function mix(n,random=Math.random){
 const a=Array.from({length:n},(_,i)=>i)
 for(let i=n-1;i>0;i--){
  const j=Math.floor(random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function check([kind,,items],input){
 const norm=x=>x.trim().normalize('NFKC').replaceAll('−','-').toLowerCase()
 if(kind==='f')return items.some(x=>norm(x)===norm(input))
 if(kind==='m')return input.length===2&&input.includes(0)&&input.includes(1)
 return input.length===(kind==='s'?1:items.length)&&input.every((n,i)=>n===i)
}
function grade(hits){return hits===5?3:hits>=3?2:1}
function answer(d,key,ok){
 const r=d.runs[key]??={todo:[0,1,2,3,4],hits:0,seen:0}
 const i=r.todo.shift(),ref=key+'-'+i
 d.last=key
 if(r.seen<5){ r.seen++; if(ok)r.hits++ }
 if(!ok){ r.todo.push(i); if(!d.wrong.includes(ref))d.wrong.push(ref) }
 if(!r.todo.length){
  delete d.runs[key]
  const stars=grade(r.hits)
  d.stars[key]=Math.max(d.stars[key]||0,stars)
  return {hits:r.hits,stars}
 }
 return null
}
if(typeof module!=='undefined')module.exports={check,grade,empty,answer,readSave,mix}
