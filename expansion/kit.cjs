'use strict'
const L=(unit,title,topics,tip,...qs)=>({unit,title,topics:topics.split('|').map(t=>t.trim()),tip,qs})
const make=(t,p,c,e)=>[t,p,c.map(x=>x==null?x:String(x)),e]
const s=(p,a,b,c,d,e)=>make('s',p,[a,b,c,d],e)
const m=(p,a,b,c,d,e)=>make('m',p,[a,b,c,d],e)
const o=(p,c,e)=>make('o',p,c,e)
const f=(p,c,e)=>make('f',p,Array.isArray(c)?c:[c],e)
// Expand at build time. Each variant carries its own answer and worked explanation.
function v(values,generate){
 const all=values.map(x=>generate(x))
 const [base,...rest]=all
 return [...base,null,null,rest]
}
const variants=q=>[q.slice(0,4),...(q[6]||[])]
module.exports={L,s,m,o,f,v,variants}
