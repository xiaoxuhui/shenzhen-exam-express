function empty(){return {stars:{},runs:{},wrong:[],last:null,turns:{},missed:{}}}
function readSave(raw,ids){
 try{
  const d=JSON.parse(raw)
  const sizes=Array.isArray(ids)?Object.fromEntries(ids.map(id=>[id,6])):ids
  const line=k=>typeof k==='string'&&/^[a-z]+-(0|[1-9]\d*)$/.test(k)&&+k.split('-')[1]<sizes[k.split('-')[0]]
  const ref=k=>typeof k==='string'&&/-[0-4]$/.test(k)&&line(k.slice(0,-2))
  const int=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n
  const record=x=>x&&Object.getPrototypeOf(x)===Object.prototype
  if(!record(d)||!record(d.stars)||!record(d.runs)||!Array.isArray(d.wrong)||
    !(d.last===null||line(d.last))||
    d.wrong.some(k=>!ref(k))||
    Object.entries(d.stars).some(([k,s])=>!line(k)||!int(s,3)||!s)||
    Object.entries(d.runs).some(([k,r])=>!line(k)||!int(r.seen,5)||!int(r.hits,r.seen)||
      !Array.isArray(r.todo)||!r.todo.length||r.todo.some(i=>!int(i,4))||new Set(r.todo).size!==r.todo.length)
  )return empty()
  // Older saves have no variant maps. An invalid map never erases earned stars.
  for(const field of ['turns','missed']){
   const map=d[field]
   d[field]=record(map)?Object.fromEntries(Object.entries(map).filter(([k,v])=>ref(k)&&int(v,999))):{}
  }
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
 if(kind==='f'){
  const number=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/
  const actual=norm(input)
  return actual!==''&&items.some(x=>{
   const expected=norm(x)
   return expected===actual||number.test(expected)&&number.test(actual)&&Number(expected)===Number(actual)
  })
 }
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
// Start after the selected station, then wrap around to skipped stations.
function nextOpen(d,c,after=-1){
 for(let step=1;step<=c.levels.length;step++){
  const i=(after+step)%c.levels.length
  if(!d.stars[c.id+'-'+i])return i
 }
 return -1
}
function variantAt(d,id,q,original=false){
 const replay=!!d.stars[id.slice(0,-2)]||d.wrong.includes(id)
 const index=original?(d.missed[id]||0):(d.turns[id]??(replay?1:0))
 return index<=(q[6]?.length||0)?index:0
}
function questionAt(q,index){
 return q[6]?.[index-1]||q
}
function turnPage(d,id,q,miss=false,used=variantAt(d,id,q)){
 if(!q[6]?.length)return
 if(miss)d.missed[id]=used
 d.turns[id]=(used+1)%(1+q[6].length)
}
if(typeof module!=='undefined')module.exports={check,grade,empty,answer,readSave,mix,nextOpen,variantAt,turnPage,questionAt}
