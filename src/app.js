const $=s=>document.querySelector(s),app=$('#app'),head=$('#head'),info=$('#info')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0'),byId=id=>courses.find(x=>x.id===id)
const topicState={},sizeById=Object.fromEntries(courses.map(c=>[c.id,c.levels.length]))
const levelCount=courses.reduce((sum,c)=>sum+c.levels.length,0)
const storeKey='sz-express-v1'
let data=empty(),offline=false,filter=0,kind='home',subject,stage,key,play,toastTimer
try{ data=readSave(localStorage.getItem(storeKey),sizeById) }catch{offline=true}
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify(data))}catch{offline=true}
 if(offline)notice('浏览器未开放存储，本次进度只保留到关闭页面。')
}
function notice(t){clearTimeout(toastTimer);$('#toast').textContent=t;toastTimer=setTimeout(()=>$('#toast').textContent='',3800)}
const won=()=>Object.keys(data.stars).length,total=()=>Object.values(data.stars).reduce((a,b)=>a+b,0)
const completed=c=>c.levels.filter((_,i)=>data.stars[c.id+'-'+i]).length
const button=(label,act,cls='')=>`<button class="${cls}" data-act="${act}">${label}</button>`
const stars=(n,size=19)=>`<span class="three">${repeat(3,i=>`<span class="${i<n?'gold':'unlit'}">${icon('star',size)}</span>`)}</span>`
const line=c=>`<span class="line" style="--c:${c.color}">${pad(c.i+1)} 号线</span>`
const back=(label,act)=>button(icon('back',18)+label,act,'back')
function topbar(){
 const tabs=[['学科大厅','home','map'],['错题本','wrong','book'],['我的成就','awards','trophy']]
 head.innerHTML=button(logo+'鹏城闯关号','home','brand')+'<nav>'+tabs.map(([t,a,g])=>button(icon(g)+t+(a==='wrong'&&data.wrong.length?`<i>${data.wrong.length}</i>`:''),a,kind===a?'active':'')).join('')+'</nav><aside>'+button(icon('star')+total(),'awards','score')+'<button data-act="help" aria-label="玩法说明">'+icon('help',23)+'</button></aside>'
}
function page(html,tab='home',scroll=true){
 $('audio')?.pause();kind=tab;topbar();app.innerHTML=html
 if(scroll){window.scrollTo(0,0);app.setAttribute('tabindex','-1');app.focus({preventScroll:true})}
}
function lobby(scroll=true){
 const cards=courses.filter(c=>!filter||(filter===1?c.i<8:c.i>=8)).map(c=>{
  let n=completed(c),active=Object.keys(data.runs).some(k=>k.startsWith(c.id+'-'))
  return `<button data-act="route:${c.id}" class="card" style="--c:${c.color}">
    <span class="cardtop">${line(c)}${active?'<small>进行中</small>':''}</span>
    <strong>${c.name}</strong>${stamp(c)}
    <span class="game">${esc(c.game)}</span>
    <span class="progress"><span class="meter"><b style="width:${100*n/c.levels.length}%"></b></span><small>${n} / ${c.levels.length} 关</small></span>
   </button>`
 }).join('')
 page(`<section class="hero">${city()}<div class="copy">
   <div class="kicker">${icon('train',18)} 深圳中考总复习</div>
   <h1>下一站，<em>满星通关</em></h1>
   <p>11 门学科 · ${levelCount} 关 · ${levelCount*5} 道基础题</p>
   <div class="herofoot">${button((data.last?'继续闯关':'开始闯关')+icon('next'),'resume','primary')}<span>${icon('flag',18)} 已通关 <b>${won()}</b> / ${levelCount} 关</span></div>
   </div></section>
   <section class="sectionbar"><h2>选择学科</h2><div class="filters">${['全部','计分科目','参考科目'].map((v,i)=>button(v,'filter:'+i,filter===i?'selected':'')).join('')}</div></section>
   <div class="grid">${cards}</div><footer>深圳中考 · 原创复习练习　/　${offline?'进度仅在本次打开期间有效':'进度保存在当前浏览器'}</footer>`,'home',scroll)
}
function route(id){
 const c=byId(id),large=c.levels.length>6
 const n=completed(c),units=[...new Set(c.levels.map(l=>l.unit))]
 const totalLevels=c.levels.length,open=nextOpen(data,c)
 const inProgress=data.last?.startsWith(id+'-')&&data.runs[data.last]?+data.last.split('-')[1]:
  c.levels.findIndex((_,i)=>data.runs[id+'-'+i])
 const suggested=inProgress<0?open:inProgress
 const top=`<div class="sectionbar"><h2>${large?'知识点目录':'闯关路线'}</h2><span>已通关 ${n} / ${totalLevels} 关</span></div>`
 const tiles=(l,i)=>{
  const k=id+'-'+i,pts=data.stars[k],r=data.runs[k],locked=!large&&i>n
  return `<button class="stop ${i===suggested?'current':''}" data-act="start:${k}" ${locked?'disabled':''}>
   <b>${locked?icon('lock',18):pad(i+1)}</b>
   <strong>${esc(l.title)}${l.topics?.length>1?`<small>${esc(l.topics.join(' · '))}</small>`:''}</strong>
   <span>${r?'继续 · '+(5-r.todo.length)+'/5':pts?stars(pts):locked?'待解锁':i===suggested?'推荐挑战':'开始'}${l.qs.some(q=>q[6])?'<small class="dynamic">可换数</small>':''}</span>${icon('arrow',17)}</button>`
 }
 const banner=`<section class="route panel">${line(c)} <h1>${c.name} · ${esc(c.game)}</h1><p>${large?`${totalLevels} 关 · ${totalLevels*5} 题　可按知识点自由选关。`:esc(c.intro)}</p>${stamp(c)}
 ${large&&suggested>=0?button((inProgress<0?'挑战':'继续')+'第 '+(suggested+1)+' 关 · '+esc(c.levels[suggested].title)+icon('next',16),'start:'+id+'-'+suggested,'jump'):''}</section>`
 if(!large)return page(`<div class="narrow" style="--c:${c.color}">${back('学科大厅','home')}${banner}${top}
 <div class="stops">${c.levels.map(tiles).join('')}</div><footer>每关 5 题，全部答对后解锁下一关。已过关的站点可以重玩摘星。</footer></div>`)
 const state=topicState[id]??={unit:'',query:'',pending:false,added:false}
 page(`<div class="directory" style="--c:${c.color}">${back('学科大厅','home')}${banner}
 ${c.task?`<div class="supplement"><button id="added" aria-pressed="${state.added}">${icon('flag',17)} 只看新增 <b>${totalLevels-36} 关</b></button>${button(icon('book',17)+' 开放自测'+icon('arrow',15),'practice:'+id)}</div>`:''}
 ${top}
 ${state.direct!==undefined?`<div class="linkBanner">已定位第 ${state.direct+1} 关 ${button("显示全部","resetTopics:"+id,"light")}</div>`:""}
 <div class="layout"><div class="units" aria-label="复习单元"></div>
 <section class="results"><div class="tools"><input type="search" id="find" aria-label="搜索知识点" placeholder="搜索关卡或知识点" value="${esc(state.query)}">
 <label><input type="checkbox" ${state.pending?'checked':''}>只看未通关</label></div>
 <div id="stations"></div></section></div></div>`)
 function draw(){
  const found=c.levels.map((l,i)=>({l,i})).filter(({l,i})=>
   (state.direct===undefined||i===state.direct)&&(!state.added||i>=36)&&(!state.unit||l.unit===state.unit)&&(!state.pending||!data.stars[id+'-'+i])&&
   [l.unit,l.title,...l.topics,l.tip,...l.qs.map(q=>q[1])].join(' ').toLowerCase().includes(state.query.trim().toLowerCase()))
  $('.units').innerHTML=['',...units].map((unit,j)=>{
   let indices=c.levels.flatMap((l,i)=>(!state.added||i>=36)&&(!unit||l.unit===unit)?[i]:[])
   if(!indices.length)return ''
   return `<button aria-pressed="${unit===state.unit}" data-index="${j}">${esc(unit||'全部单元')} <small>${indices.filter(i=>data.stars[id+'-'+i]).length}/${indices.length}</small></button>`
  }).join('')
  $('#stations').innerHTML=found.length?units.map(unit=>{
   const rows=found.filter(({l})=>l.unit===unit)
   if(!rows.length)return ''
   return `<h3>${esc(unit)}<small>${rows.length} 关</small></h3><div class="stops">${rows.map(({l,i})=>tiles(l,i)).join('')}</div>`
  }).join(''):`<div class="empty"><h3>没有匹配的关卡</h3>${button('显示全部','resetTopics:'+id,'light')}</div>`
 }
 draw()
 function unlink(){delete state.direct;$('.linkBanner')?.remove()}
 $('.units').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  unlink();state.unit=units[+b.dataset.index-1]||'';state.query='';$('#find').value=''
  draw()
  $('.units [aria-pressed=true]').focus({preventScroll:true})
  $('.layout').scrollIntoView({block:'start'})
 }
 if($('#added'))$('#added').onclick=()=>{
  unlink();state.added=!state.added;state.unit='';state.query='';$('#find').value=''
  $('#added').setAttribute('aria-pressed',String(state.added))
  draw()
 }
 $('#find').oninput=e=>{unlink();state.query=e.target.value;state.unit='';draw()}
 $('.tools input[type=checkbox]').onchange=e=>{unlink();state.pending=e.target.checked;draw()}
}
function practice(id){
 const c=byId(id),task=c.task
 page(`<div class="narrow workshop" style="--c:${c.color}">${back(c.name+' · 知识点目录','route:'+id)}
 <section class="panel">${line(c)} <b>${c.name} · 开放自测</b>
 <h1>${esc(task.title)}</h1><p>${esc(task.prompt)}</p>
 <small>请先动笔或口述，再对照要点检查。本项不计星。</small>
 <details><summary>查看自评要点与参考思路 ${icon('arrow',16)}</summary>
 <h2>自评要点 <span id="checked"></span></h2>
 ${task.criteria.map((point,i)=>`<label><input type="checkbox" value="${i}"><span>${esc(point)}</span></label>`).join('')}
 <h2>参考思路</h2>${id==='math'?sketch('math-fold',['',task.prompt]):''}<p>${esc(task.example)}</p>
 </details><div class="actions">${button('返回目录','route:'+id,'primary')}</div>
 </section></div>`)
 const boxes=[...document.querySelectorAll('.workshop input')]
 const storage=storeKey+'-practice-'+id+'-1'
 function score(){$('#checked').textContent=boxes.filter(b=>b.checked).length+' / '+boxes.length}
 try{
  const marks=JSON.parse(localStorage.getItem(storage))
  boxes.forEach((box,i)=>{box.checked=marks?.[i]===true})
 }catch{}
 score()
 $('.workshop details').onchange=()=>{
  score()
  try{localStorage.setItem(storage,JSON.stringify(boxes.map(b=>b.checked)))}
  catch{notice('自评记录仅在本页保留')}
 }
}
function resetTopics(id){delete topicState[id];route(id)}
function questionText(id,stage,text){
 const p=text.lastIndexOf('\n')
 if(id!=='english'||stage<39||stage>46||p<1)return esc(text)
 return '<span class="passage" lang="en">'+esc(text.slice(0,p))+'</span>\n'+esc(text.slice(p+1))
}
function start(k,ref,forced){
 const [id,i]=k.split('-')
 subject=byId(id);stage=+i;key=k
 if(!ref){
  data.last=k
  // Reopening a cleared station is itself a new run, even before its first answer.
  if(data.stars[k]&&!data.runs[k])data.runs[k]={todo:[0,1,2,3,4],hits:0,seen:0}
  save()
 }
 const l=subject.levels[stage],r=data.runs[k]
 const pos=ref?+ref.split('-')[2]:r?.todo[0]??0
 const base=l.qs[pos],qid=k+'-'+pos
 const current=forced??variantAt(data,qid,base,!!ref)
 const q=questionAt(base,current)
 const order=mix(q[2].length)
 if(q[0]==='o'&&order.every((v,i)=>v===i))order.reverse()
 play={q,ref,base,qid,current,order,chosen:[],submitted:false}
 const tag={s:'单选题',m:'多选题 · 选两项',o:'排序题 · 依次点击',f:'填空题'}[q[0]]
 page(`<div class="narrow quiz" style="--c:${subject.color}">
 ${ref?back('错题本','wrong'):back(subject.name+' · 闯关路线','route:'+id)}
 <section class="panel">
 <div class="qhead">${line(subject)}<b>${subject.name} · ${l.title}</b><small>${ref?'错题重练':r?.seen===5?'回练 · 余 '+r.todo.length+' 题':'第 '+(pos+1)+' / 5 题'}</small></div>
 ${ref?'':`<div class="track"><div style="width:${20*(5-(r?.todo.length??5))}%"></div></div>`}
 <details class="tip" ${!ref&&!r?.seen?'open':''}><summary>${icon('bulb',18)} 考点速记 ${icon('arrow',16)}</summary><p>${esc(l.tip)}</p></details>
 <div class="qtype">${tag}${base[6]?`<span>数据组 ${current+1} / ${1+base[6].length}</span>`+button('换一组数','swap','swap'):''}</div>
 ${stage>=36?`<p class="focus-topic">第 ${stage+1} 关 · ${esc(l.topics[pos])}</p>`:''}
 <h2 class="prompt">${questionText(id,stage,q[1])}</h2>
 ${sketch(qid,q)}
 ${q[4]?`<div class="audio"><audio controls preload="metadata" aria-label="播放听力" src="${q[5]}"></audio><details><summary>查看原文</summary>${esc(q[4])}</details></div>`:''}
 <form id="response">
 <div id="choices">${q[0]==='f'?'<input aria-label="你的答案" maxlength="120" placeholder="输入你的答案" autocomplete="off" required>':''}</div>
 <div id="result" aria-live="polite"></div>
 <div class="actions"><button class="primary" id="submit" disabled>提交答案 ${icon('next')}</button></div>
 </form>
 <div class="question-report">
 <button type="button" data-act="report" aria-describedby="report-note">${icon('flag',16)}反馈这道题</button>
 <small id="report-note">可离线填，联网提交</small>
 </div></section></div>`,ref?'wrong':'home')
 $('#response').onsubmit=e=>{e.preventDefault();submit()}
 if($('#choices input'))$('#choices input').oninput=paint
 paint()
}
function swap(){
 const {base,qid,current,ref,submitted}=play
 if(!base[6]||submitted)return
 turnPage(data,qid,base,false,current)
 save()
 start(key,ref,variantAt(data,qid,base))
}
function paint(focus){
 const {q,chosen,order,submitted}=play
 const [t,,items]=q
 let ready=false
 if(t==='f'){
  ready=!!$('#choices input').value.trim()
  $('#choices input').disabled=submitted
 }else{
  $('#choices').innerHTML=order.map((v,i)=>{
   const n=chosen.indexOf(v)
   let cls=n>=0?'picked':''
   if(submitted&&t!=='o'){
    if(v===0||t==='m'&&v===1)cls='correct'
    else if(n>=0)cls='bad'
   }
   return `<button type="button" data-act="pick:${v}" aria-pressed="${n>=0}" class="choice ${cls}" ${submitted?'disabled':''}><b>${t==='o'?(n<0?'·':n+1):'ABCD'[i]}</b><span>${esc(items[v])}</span>${n>=0&&t!=='o'?icon(cls==='bad'?'close':'ok',18):''}</button>`
  }).join('')
  ready=chosen.length===(t==='s'?1:t==='m'?2:items.length)
  if(focus!==undefined)$('#choices [data-act="pick:'+focus+'"]').focus({preventScroll:true})
 }
 $('#submit').disabled=!ready||submitted
}
function choose(n){
 const {q,chosen,submitted}=play
 if(submitted)return
 if(q[0]==='s')play.chosen=[n]
 else if(chosen.includes(n))chosen.splice(chosen.indexOf(n),1)
 else if(q[0]==='m'&&chosen.length===2)return notice('请选择两项，可再点一次取消已选项')
 else chosen.push(n)
 paint(n)
}
function submit(){
 if(play.submitted||$('#submit').disabled)return
 play.submitted=true
 const {q,ref,chosen}=play
 const [t,,items,why]=q
 const ok=check(q,t==='f'?$('#choices input').value:chosen)
 turnPage(data,play.qid,play.base,!ok&&!ref&&!data.wrong.includes(play.qid),play.current)
 if($('.swap'))$('.swap').disabled=true
 if(ref){
  if(ok){data.wrong=data.wrong.filter(k=>k!==ref);delete data.missed[ref]}
 }
 else play.end=answer(data,key,ok)
 save();paint();topbar()
 const right=t==='m'?items.slice(0,2).join('、'):t==='o'?items.join(' → '):items[0]
 $('#result').innerHTML=`<div class="feedback ${ok?'correct':'bad'}">
 <strong>${icon(ok?'ok':'close')}${ok?(ref?'答对了，已移出错题本':'答对了！'):(ref?'再想一想，已保留在错题本':'答错了，稍后再练')}</strong>
 ${!ok||t==='o'?'<b>参考答案　'+esc(right)+'</b>':''}<p>${esc(why)}</p></div>`
 $('.actions').innerHTML=button((ref?(ok?(mistakes().length?'下一道错题':'完成复习'):'重新作答'):play.end?'查看成绩':'下一题')+icon('next'),'advance','primary')
 $('.actions button').type='button';$('.actions button').focus({preventScroll:true})
 $('.actions').scrollIntoView({block:'nearest'})
}
function advance(){
 if(play.ref){
  const next=data.wrong.includes(play.ref)?play.ref:mistakes()[0]
  if(next===play.ref&&play.base[6])return start(key,next,variantAt(data,next,play.base))
  return next?retry(next):wrong()
 }
 if(!play.end)return start(key)
 const c=subject,nextIndex=nextOpen(data,c,stage),final=nextIndex===-1
 page(`<div class="narrow finish panel">${stamp(c)}<h1>${final?c.name+'全线通关！':'顺利到站！'}</h1>
 ${stars(play.end.stars,45)}
 <h2>${stage+1} / ${c.levels.length}　${esc(c.levels[stage].title)}</h2>
 <p>首次答对 ${play.end.hits} / 5 题 · 本关最佳 ${data.stars[key]} 星</p>
 <div class="actions">${button('返回路线','route:'+c.id,'light')}${button('再玩一次','start:'+key,'light')}${final?button('查看成就','awards','primary'):button('下一关'+icon('next'),'start:'+c.id+'-'+nextIndex,'primary')}</div></div>`)
}
let wrongSubject=''
function mistakes(){return data.wrong.filter(ref=>!wrongSubject||ref.startsWith(wrongSubject+'-'))}
function wrong(){
 const list=mistakes()
 const groups=courses.map(c=>({c,count:data.wrong.filter(k=>k.startsWith(c.id+'-')).length})).filter(x=>x.count||x.c.id===wrongSubject)
 const select=groups.length?`<div class="wrongFilters">${[['','全部',data.wrong.length],...groups.map(({c,count})=>[c.id,c.name,count])].map(([id,label,count])=>button(label+' '+count,'group:'+id,!id&&!wrongSubject||id===wrongSubject?'on':'')).join('')}</div>`:''
 page(`<div class="narrow">${back('学科大厅','home')}<div class="sectionbar"><h2>错题本 · ${list.length} 题</h2>${list.length?button('开始重练'+icon('next'),'retry:'+list[0],'primary'):''}</div>
 ${select}${list.length?'<p>选择原题，或进入后换一组数。重练答对才会移出错题本。</p>'+list.map(ref=>{
 const [id,i,j]=ref.split('-'),c=byId(id),l=c.levels[i],base=l.qs[j],q=questionAt(base,variantAt(data,ref,base,true))
 return button(line(c)+' <b>'+c.name+' · '+esc(l.title)+'</b>'+(base[6]?'<span class="dynamic">可换数</span>':'')+'<div>'+esc(q[1])+'</div>','retry:'+ref,'panel entry')
 }).join(''):`<div class="finish panel">${icon('book',52)}<h2>${wrongSubject?byId(wrongSubject).name+'错题已清空':'错题本已清空'}</h2><p>闯关时答错的题目会自动收录到这里。</p>${button('去闯关'+icon('next'),'home','primary')}</div>`}</div>`,'wrong')
}
function retry(ref){start(ref.slice(0,-2),ref)}
function awards(){
 page(`${back('学科大厅','home')}<div class="sectionbar"><h2>我的成就</h2><strong>通关 ${won()} / ${levelCount}　·　星星 ${total()} / ${levelCount*3}</strong></div>
 <p>每条线路全部通关，点亮对应的学科徽章。每一关都拿到 3 星就能获得满星标记。</p>
 <div class="grid">${courses.map(c=>{
 const n=completed(c),s=c.levels.reduce((sum,_,i)=>sum+(data.stars[c.id+'-'+i]||0),0)
 return button(stamp(c)+'<strong>'+c.name+'</strong><p>'+(n===c.levels.length?s===3*c.levels.length?'满星达成':'全线通关':'已通关 '+n+'/'+c.levels.length)+' · '+s+' 星</p>','route:'+c.id,'panel badge '+(n<c.levels.length?'dim':''))
 }).join('')}</div>`,'awards')
}
const reportKinds={answer:'答案有误',unclear:'题意不清',solution:'解析有误',media:'图或音频',scope:'超出范围',other:'其他问题'}
const reportDrafts=new Map()
let repaintReport
function reportNonce(){
 if(crypto.randomUUID)return crypto.randomUUID()
 const b=crypto.getRandomValues(new Uint8Array(16))
 b[6]=(b[6]&15)|64
 b[8]=(b[8]&63)|128
 const hex=Array.from(b,n=>n.toString(16).padStart(2,'0')).join('')
 return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-')
}
function reportQuestion(){
 const {qid,current:variant}=play,release=GAME_VERSION
 const [id,i,j]=qid.split('-')
 const store=storeKey+'-report-'+release+'-'+qid+'-'+variant
 // A pending submission belongs to its original question, even after a dialog is closed.
 let draft=reportDrafts.get(store)
 if(!draft){
  draft={kind:'',note:'',nonce:''}
  try{
   const row=JSON.parse(localStorage.getItem(store))
   if(row&&typeof row.note==='string'&&row.note.length<=120){
    draft.note=row.note
    if(Object.keys(reportKinds).includes(row.kind))draft.kind=row.kind
    if(draft.kind&&typeof row.nonce==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(row.nonce)){
     draft.nonce=row.nonce
     draft.failed=Number.isInteger(row.failed)&&row.failed>=400?row.failed:true
    }
   }
  }catch{}
  reportDrafts.set(store,draft)
 }
 info.innerHTML=`<section class="report-panel" aria-labelledby="report-heading">
  <div class="sectionbar"><h2 id="report-heading">反馈这道题</h2><button type="button" data-act="close" aria-label="关闭反馈">${icon('close',20)}</button></div>
  <p class="report-location">${esc(byId(id).name)} · 第 ${+i+1} 关 · 第 ${+j+1} 题 · 数据组 ${variant+1}</p>
  <form id="report-form" autocomplete="off">
   <fieldset>
    <legend>哪里有问题？</legend>
    <div class="report-kinds">${Object.entries(reportKinds).map(([value,label])=>`<label><input name="reason" type="radio" value="${value}" required ${draft.kind===value?'checked':''}><span>${label}</span></label>`).join('')}</div>
    <label class="report-caption" for="report-detail">补充说明（选填）<small id="report-count"></small></label>
    <textarea id="report-detail" rows="2" maxlength="120" placeholder="比如，计算时漏了一个负号。" aria-describedby="report-privacy"></textarea>
   </fieldset>
   <p id="report-privacy">反馈只保存在游戏服务器上，仅供维护使用，不公开，也不上传答题记录。请勿填写姓名、学校或联系方式。</p>
   <small id="report-save"></small>
   <div id="report-error" hidden>
    <p role="alert"></p>
    <button type="button" id="report-copy">复制反馈码</button>
    <code></code><small id="report-hint" role="status"></small>
   </div>
   <button class="primary" type="submit" id="report-submit">提交反馈</button>
  </form>
  <p id="report-done" role="status" hidden>${icon('ok',22)} 已收到反馈，谢谢你！</p>
  <button class="light" type="button" data-act="close">继续答题</button>
 </section>`
 const form=$('#report-form'),detail=$('#report-detail'),send=$('#report-submit')
 const error=$('#report-error'),hint=$('#report-hint')
 const code=error.querySelector('code'),saveInfo=$('#report-save')
 detail.value=draft.note
 const payload=()=>({qid,variant,release,kind:draft.kind,note:draft.note.trim(),nonce:draft.nonce})
 function persist(){
  const {kind,note,nonce,failed}=draft
  try{
   if(kind||note)localStorage.setItem(store,JSON.stringify({kind,note,nonce,failed}))
   else localStorage.removeItem(store)
   saveInfo.textContent=kind||note?'草稿已保存在本机，提交成功后清除。':''
  }catch{saveInfo.textContent='本次草稿只能保留到关闭游戏。'}
 }
 function render(){
  if(!info.contains(form))return
  form.hidden=!!draft.done
  $('#report-done').hidden=!draft.done
  if(draft.done){
   detail.value=''
   if(info.open)info.querySelector('.light').focus()
   return
  }
  form.querySelector('fieldset').disabled=!!draft.pending
  $('#report-count').textContent=draft.note.length+' / 120'
  send.disabled=!draft.kind||!!draft.pending
  send.textContent=draft.pending?'正在提交…':draft.failed?'重新提交':'提交反馈'
  error.hidden=!draft.failed
  if(draft.failed){
   error.querySelector('p').textContent=draft.failed===429?'提交较多，请稍后重试。':draft.failed===400?'未能提交，请检查填写内容。':'未确认提交成功，请联网后重试。'
   code.textContent=['PC',release,qid,variant,draft.kind].join('|')
   hint.textContent='也可长按复制反馈码，码中不含补充说明。'
   if(info.open)send.scrollIntoView({block:'nearest'})
  }
 }
 form.oninput=()=>{
  if(draft.pending||draft.done)return
  const kind=form.elements.reason.value,note=detail.value
  if(draft.kind!==kind||draft.note.trim()!==note.trim()){
   draft.nonce=''
   draft.failed=false
  }
  Object.assign(draft,{kind,note})
  persist()
  render()
 }
 $('#report-copy').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(code.textContent)
   hint.textContent='已复制反馈码，不含补充说明。'
  }catch{
   const range=document.createRange(),selection=window.getSelection()
   range.selectNodeContents(code)
   selection.removeAllRanges()
   selection.addRange(range)
   hint.textContent='请长按上方反馈码复制。'
  }
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!draft.kind||draft.pending||draft.done)return
  draft.pending=true
  draft.failed=false
  render()
  let timer
  try{
   if(!draft.nonce)draft.nonce=reportNonce()
   persist()
   const timeout=new Promise(resolve=>{timer=setTimeout(()=>resolve(null),25000)})
   const result=await Promise.race([window.sendExamFeedback(payload()),timeout])
   if(result?.ok===true&&result.status>=200&&result.status<300){
    draft.done=true
    draft.note=draft.nonce=draft.kind=''
    persist()
   }else draft.failed=result?.status||true
  }catch{draft.failed=true}
  finally{
   clearTimeout(timer)
   draft.pending=false
   if(draft.failed)persist()
   repaintReport(draft)
  }
 }
 repaintReport=changed=>{if(changed===draft)render()}
 render()
 info.showModal()
 info.scrollTop=0
}
function help(){
 info.innerHTML=`<div class="sectionbar"><h2>乘车指南</h2>${button('关闭'+icon('close',16),'close')}</div>
 <h3>如何闯关？</h3><p>文化课可按单元、知识点或关键词选关，也可顺序闯关。单选选一项，多选选两项，排序按顺序逐个点击，再点可取消。填空请按题目要求输入。</p>
 <h3>怎样查缺补漏？</h3><p>进入文化课，点“只看新增”查看第 37 关起的补充题。可配合搜索或“只看未通关”。“开放自测”适合动笔或口述，完成后展开参考思路自评，不计星。</p>
 <h3>怎样换数练习？</h3><p>标有“可换数”的关卡有计算变式。提交后再遇到同题会轮换数据，作答前也可以点“换一组数”。错题本会保留答错时的题面，支持换数重练。</p>
 <h3>如何拿满星？</h3><p>每关 5 题，答错后会再次出现，全部答对才能过关。首轮答对 0–2 题得 1 星，3–4 题得 2 星，5 题得 3 星。重玩保留最高星级。</p>
 <h3>进度存在哪里？</h3><p>提交答案后自动保存在当前浏览器。换设备、移动文件、使用隐私模式或清理数据可能丢失进度。错题只在错题本里重练答对后移除。</p>
 <h3>复习范围</h3><p>参考<a href="https://szeb.sz.gov.cn/home/xxgk/flzy/zcfgjjd/zcfg/fwxsjz/content/post_11245012.html" target="_blank" rel="noopener">深圳市中考改革实施意见</a>及<a href="https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_12687196.html" target="_blank" rel="noopener">2026 年招生通知</a>，物理、化学各含实验知识。地理已完成并保留，未含生物学。练习为原创选编，星星仅代表游戏进度。听力内置合成语音，口语、体育、写作和实验仍需线下练习。</p>`
 info.showModal()
}
function resume(){
 const last=data.last
 if(last&&(!data.stars[last]||data.runs[last]))return start(last)
 const c=last&&byId(last.split('-')[0])
 if(c){
  const i=nextOpen(data,c,+last.split('-')[1])
  if(i>=0)return start(c.id+'-'+i)
 }
 const next=courses.find(x=>nextOpen(data,x)>=0)
 if(next)return start(next.id+'-'+nextOpen(data,next))
 awards()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]')
 if(!b||b.disabled)return
 const [a,v]=b.dataset.act.split(':')

 const actions={report:reportQuestion,practice,group:id=>{wrongSubject=id;wrong()},resetTopics,swap,home:()=>lobby(),wrong:()=>{if(!b.classList.contains('back'))wrongSubject='';wrong()},awards,route,start,help,close:()=>info.close(),filter:n=>{filter=+n;lobby(false)},pick:n=>choose(+n),advance,retry,resume}
 actions[a](v)
})
function openIndex(){
 const link=/^#([a-z]+)-([1-9]\d?)$/.exec(location.hash)
 const c=link&&byId(link[1])
 const direct=link&&Number(link[2])-1
 if(!c?.task||!c.levels[direct])return lobby()
 topicState[c.id]={direct,unit:'',query:'',pending:false,added:false}
 route(c.id)
}
window.addEventListener('hashchange',openIndex)
openIndex()
if(offline)notice('浏览器未开放本地存储，进度仅在本次打开期间有效。')


// Android 外壳通过此函数判断系统返回键是否已由网页处理。
window.gameBack=()=>{
 if(info.open){info.close();return true}
 const b=$('main .back')||$('.finish [data-act^="route:"]')
 if(!b)return false
 b.click()
 return true
}
