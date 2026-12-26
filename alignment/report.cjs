'use strict'
const fs=require('node:fs')
const {catalog,stats}=require('../expansion/catalog.cjs')
const types={s:'单选',m:'双选',o:'排序',f:'填空'}
function clean(t){return String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('|','&#124;').replaceAll('\n',' ')}
function link(id,n){return 'https://xiaoxuhui.github.io/shenzhen-exam-express/?v='+require('../package.json').version+'#'+id+'-'+n}
function reports(courses){
 const files={}
 const overview=['# 深圳中考七科复习核对表','',
 '从 [1.1.0 基线](https://github.com/xiaoxuhui/shenzhen-exam-express/tree/baseline-v1.1.0)的七科 1,260 题出发。先看各科的“课标与试题”，了解考点、原有练习的深度及补充理由。再从“逐题清单”核对具体题干，点击关号可定位到网页版。','',
 '参考[教育部课标公告及分科附件](https://www.moe.gov.cn/srcsite/A26/s8001/202204/t20220420_619921.html)、[日常修订版解读书目](https://xuanshu.hep.com.cn/front/bookFair/findBookFairDetails?onlineBookFairId=6a169782e4b058ce920f9db5&timeType=1)、[深圳市 2026 年考试通知](https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_12687196.html)及[理化实验范围说明](https://szeb.sz.gov.cn/home/gzcy/zcwdpt/ksfw/content/post_11070450.html)。各学科报告标明实际核对的版本、试题年份及公开范围。整理、节选和考后回忆资料只能支持具体题型判断，无法据此统计近年整卷考频。','',
 '## 如何读表','',
 '- 旧题查到相近名词时，还要检查学生是否真正需要运用它作答。例如能背出公式，未必能从图表中确定应代入的量。每个学科的报告分别解释欠缺和补强的位置。',
 '- 题数按一道独立题干计一次，关联多个考点也只计一道。换数题的其余数据组另计。关末纠错、重玩和开放自测均不计入题数。',
 '- 每关五题。清单以“关号.题序”定位，点击后从本关当前进度开始。旧关标签沿用原目录，新增部分逐题标出主考点。所有新增题均为原创练习。',
 '- 补练围绕已查明的缺口设计，覆盖深度不等同于考试分值。写作、口语、实验实操、作图和长篇论述需结合完整任务与教师反馈继续练习。','',
 '| 学科 | 旧题 | 增加关数 | 增加基础题 | 增加变式 | 当前基础题 | 核对与审核 |',
 '| --- | ---: | ---: | ---: | ---: | ---: | --- |']
 for(const c of courses.slice(0,7)){
  const rows=['# '+c.name+'逐题清单','',
   '['+c.name+'课标与试题核对]('+c.id+'.md) · [审核修订](../../review/v3/'+c.id+'.md) · [返回七科汇总](README.md)','',
   '点击题号可打开对应关卡。旧题列关名，新增题列本题主考点。题干为首组数据，选择项、听力和解析在游戏内查看。','']
  const delta=stats({levels:c.levels.slice(36)})
  overview.push('| '+c.name+' | 180 | '+delta.levels+' | '+delta.base+' | '+delta.extra+' | '+stats(c).base+' | [课标与试题]('+c.id+'.md) · [逐题清单]('+c.id+'-items.md) · [独审](../../review/v3/'+c.id+'.md) |')
  for(const [i,l] of c.levels.entries()){
   if(i===0||l.unit!==c.levels[i-1].unit)rows.push('','## '+l.unit,'','| 题号 | '+(i>=36?'主考点':'关名')+' | 题型 | 题干 | 另附变式 |','| --- | --- | --- | --- | ---: |')
   l.qs.forEach(([t,p,,,,,variants],j)=>rows.push('| ['+(i+1)+'.'+(j+1)+']('+link(c.id,i+1)+') | '+clean(i>=36?l.topics[j]:l.title)+' | '+types[t]+' | '+clean(p)+' | '+(variants?.length||0)+' |'))
  }
  files[c.id+'-items.md']=rows.join('\n')+'\n'
 }
 overview.push('','## 七项开放自测','','从每科学科目录打开“开放自测”。先完成纸笔或口述任务，再展开自评要点，对照参考思路逐项勾选。勾选记录只存本机，游戏不对开放答案自动评分。','')
 for(const c of courses.slice(0,7))overview.push('- '+c.name+' · '+c.task.title)
 files['README.md']=overview.join('\n')+'\n'
 return files
}
module.exports=reports
if(require.main===module)for(const [name,body] of Object.entries(reports(catalog())))fs.writeFileSync('docs/对标/'+name,body)
