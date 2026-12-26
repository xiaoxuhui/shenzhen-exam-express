const fs=require('node:fs')
const {catalog,stats}=require('./catalog.cjs')
function index(courses){
 const out=['# 复习知识点索引','',
 '本索引从七门文化课的题库自动生成。每关五道基础题，重练数据组另计。第 1 至 6 关沿用初版，后续按单元和知识点展开。可在游戏中搜索关名、知识点和题干。','',
 '范围参考[教育部义务教育课程标准汇总](https://www.moe.gov.cn/srcsite/A26/s8001/202204/t20220420_619921.html)和[深圳市中考改革实施意见](https://szeb.sz.gov.cn/home/xxgk/flzy/zcfgjjd/zcfg/fwxsjz/content/post_11245012.html)。下列标签供复习定位，同一个知识点可能跨关出现。写作、口语表达、动手实验和作图仍需结合纸笔或实践训练。','',
 '| 学科 | 关卡 | 基础题 | 其中可换数 | 另附变式 | 审校 |','| --- | ---: | ---: | ---: | ---: | --- |']
 for(const c of courses.slice(0,7)){
  const {levels,base,varied,extra}=stats(c)
  out.push(`| [${c.name}](#${c.name}) | ${levels} | ${base} | ${varied} | ${extra} | [记录](../review/v2/${c.id}.md) |`)
 }
 for(const c of courses.slice(0,7)){
  out.push('','## '+c.name,'','| 关卡 | 单元 | 知识点与技能 | 可换数题 |','| --- | --- | --- | ---: |')
  c.levels.forEach((l,i)=>{
   const topics=l.topics.join('、')
   out.push(`| ${i+1} · ${l.title} | ${l.unit} | ${topics} | ${l.qs.filter(q=>q[6]).length} |`)
  })
 }
 return out.join('\n')+'\n'
}
module.exports=index
if(require.main===module)fs.writeFileSync('docs/知识点索引.md',index(catalog()))
