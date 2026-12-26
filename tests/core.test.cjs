const {test}=require('node:test'), a=require('node:assert/strict')
const {check,grade,empty,answer,readSave,mix}=require('../src/core')
test('四类答案，包括全角和乱序多选',()=>{
 a.ok(check(['s','',[]],[0])); a.ok(!check(['s'],[1]))
 a.ok(check(['m'],[1,0])); a.ok(!check(['m'],[0,0])); a.ok(!check(['m'],[0]))
 a.ok(check(['o','',['甲','乙','丙']],[0,1,2]))
 a.ok(!check(['o','',['甲','乙','丙']],[0,2,1]))
 a.ok(check(['f','',['12','twelve']],' １２ ')); a.ok(check(['f','',['twelve']],'TWELVE'))
 a.ok(!check(['f','',['12']],'1 2')); a.ok(!check(['f','',['2']],''))
})
test('重新排列后元素一一对应',()=>{a.deepEqual(mix(4,()=>0),[1,2,3,0]);a.deepEqual(mix(3,()=>.99),[0,1,2])})
test('通关、重玩不扣星，错题不重复',()=>{
 const d=empty(),k='math-0'
 for(let i=0;i<5;i++) answer(d,k,true)
 a.equal(d.stars[k],3);a.ok(!d.runs[k])
 for(let i=0;i<5;i++) answer(d,k,i!==0)
 a.deepEqual(d.runs[k],{todo:[0],hits:4,seen:5})
 answer(d,k,false)
 a.deepEqual(d.wrong,['math-0-0'])
 const end=answer(d,k,true)
 a.equal(end.hits,4); a.equal(end.stars,2);a.equal(d.stars[k],3)
 a.deepEqual([0,2,3,4,5].map(grade),[1,1,2,2,3])
})
test('损坏存档恢复，读写进度保留',()=>{
 const d=empty();answer(d,'math-0',false)
 a.deepEqual(readSave(JSON.stringify(d),['math']),d)
 for(const s of ['{','null','[]',JSON.stringify({...d,stars:{'math-99':3}}),JSON.stringify({...d,runs:{'math-0':{todo:[]}}})])a.deepEqual(readSave(s,['math']),empty())
})


const {nextOpen,variantAt,turnPage,questionAt}=require('../src/core')
test('旧版存档原样迁入，新版长线路和错题号可保存',()=>{
 const old={stars:{'math-5':3},runs:{'chinese-3':{todo:[1,2,3,4,0],hits:0,seen:1}},last:'chinese-3',wrong:['chinese-3-0']}
 const sizes={math:36,chinese:36,pe:6}
 const d=readSave(JSON.stringify(old),sizes)
 a.deepEqual(d,{...empty(),...old})
 answer(d,'math-35',false)
 a.deepEqual(readSave(JSON.stringify(d),sizes),d)
 for(const last of ['math-36','pe-6','math-03','art-0'])a.deepEqual(readSave(JSON.stringify({...d,last}),sizes),empty())
})
test('专题跳关仍能继续，按顺序找出所有缺口后才能全线通关',()=>{
 const d=empty(),c={id:'math',levels:Array(36).fill({})}
 d.stars['math-35']=2
 a.equal(nextOpen(d,c,35),0)
 a.equal(nextOpen(d,c,17),18)
 for(let i=0;i<35;i++)d.stars['math-'+i]=3
 a.equal(nextOpen(d,c,19),-1)
 delete d.stars['math-11']
 a.equal(nextOpen(d,c,15),11)
})
test('每次换数同时改变答案与解析，刷新保留，原错题可找回',()=>{
 const q=['f','3×2',['6'],'乘积6',null,null,[['f','4×2',['8'],'乘积8'],['f','5×2',['10'],'乘积10']]]
 const id='math-19-4',d=empty()
 a.equal(variantAt(d,id,q),0)
 turnPage(d,id,q,true)
 a.equal(variantAt(d,id,q),1)
 const saved=readSave(JSON.stringify(d),{math:36})
 a.equal(variantAt(saved,id,q),1)
 a.deepEqual(questionAt(q,variantAt(saved,id,q)),q[6][0])
 a.equal(variantAt(saved,id,q,true),0)
 turnPage(saved,id,q,false)
 a.equal(variantAt(saved,id,q),2)
 turnPage(saved,id,q,false)
 a.equal(variantAt(saved,id,q),0)
 a.equal(questionAt(q,111)[1],q[1])
})
test('数字填空兼容等值小数，不把空串、指数误作普通整数',()=>{
 a.ok(check(['f','',['1.20']],'1.2'));a.ok(!check(['f','',['0']],''))
 a.ok(!check(['f','',['100']],'1e2'))
 a.ok(!check(['f','',['15']],'1 5'))
 a.ok(!check(['f','',['15']],'15.01'))
})

test('旧版已通过的关与错题首次重练用下一组数，原题可找回',()=>{
 const q=['f','半价 8',['4'],'除以二',null,null,[['f','半价 10',['5'],'除以二']]]
 const d=readSave('{"stars":{"math-0":3},"wrong":["math-1-4"],"runs":{},"last":"math-1"}',{math:36})
 a.equal(variantAt(d,'math-0-0',q),1)
 a.equal(variantAt(d,'math-1-4',q),1)
 a.equal(variantAt(d,'math-1-4',q,true),0)
 a.equal(variantAt(d,'math-1-3',q),0)
 turnPage(d,'math-0-0',q)
 a.equal(variantAt(d,'math-0-0',q),0)
})
