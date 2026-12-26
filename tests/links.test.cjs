const {test}=require('node:test')
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const targets=require('./targets.json')
const index='docs/知识点索引.md'
const at=p=>fs.readFileSync(p,'utf8')
test('所有核对报告、清单与独审的相对路径可用',()=>{
 const list=[index,'alignment/README.md',...['docs/对标','review/v3'].flatMap(dir=>
  fs.readdirSync(dir).filter(x=>x.endsWith('.md')).map(x=>dir+'/'+x))]
 for(const name of list)for(const m of at(name).matchAll(/\]\(([^)]+)\)/g)){
  if(/^(?:https?:|#)/.test(m[1]))continue
  const resolved=path.resolve(path.dirname(name),decodeURIComponent(m[1].split('#')[0]))
  a.ok(fs.existsSync(resolved),name+' 中的 '+m[1])
 }
})
test('目录覆盖每关，每道题都能回到对应的关卡',()=>{
 const refs=s=>Array.from(s.replaceAll('?v='+require('../package.json').version+'#','?current#').matchAll(/\?current#([a-z]+-\d+)\)/g),m=>m[1])
 const all=[]
 for(const [id,n] of Object.entries(targets)){
  if(n===6)continue
  const keys=Array.from({length:n},(_,j)=>id+'-'+(j+1))
  all.push(...keys)
  a.deepEqual(refs(at('docs/对标/'+id+'-items.md')),keys.flatMap(k=>Array(5).fill(k)))
 }
 a.deepEqual(refs(at(index)),all)
})
