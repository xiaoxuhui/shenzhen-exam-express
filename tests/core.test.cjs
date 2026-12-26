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

