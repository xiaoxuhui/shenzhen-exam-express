const $=s=>document.querySelector(s),app=$('#app'),head=$('#head'),info=$('#info')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0'),byId=id=>courses.find(x=>x.id===id)
const storeKey='sz-express-v1'
let data=empty(),offline=false,filter=0,kind='home',subject,stage,key,play,toastTimer
try{ data=readSave(localStorage.getItem(storeKey),courses.map(c=>c.id)) }catch{offline=true}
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
    <span class="progress">${repeat(6,i=>`<b class="${data.stars[c.id+'-'+i]?'done':''}"></b>`)}<small>${n} / 6 关</small></span>
   </button>`
 }).join('')
 page(`<section class="hero">${city()}<div class="copy">
   <div class="kicker">${icon('train',18)} 深圳中考总复习</div>
   <h1>下一站，<em>满星通关</em></h1>
   <p>搭乘 11 条学科专线，点亮 66 个知识站点。</p>
   <div class="herofoot">${button((data.last?'继续闯关':'开始闯关')+icon('next'),'resume','primary')}<span>${icon('flag',18)} 已通关 <b>${won()}</b> / 66 关</span></div>
   </div></section>
   <section class="sectionbar"><h2>选择学科</h2><div class="filters">${['全部','计分科目','参考科目'].map((v,i)=>button(v,'filter:'+i,filter===i?'selected':'')).join('')}</div></section>
   <div class="grid">${cards}</div><footer>深圳中考 · 原创复习练习　/　${offline?'进度仅在本次打开期间有效':'进度保存在当前浏览器'}</footer>`,'home',scroll)
}
function route(id){
 const c=byId(id)
 const n=completed(c)
 page(`<div class="narrow" style="--c:${c.color}">${back('学科大厅','home')}
 <section class="route panel">${line(c)} <h1>${c.name} · ${esc(c.game)}</h1><p>${esc(c.intro)}</p>${stamp(c)}</section>
 <div class="sectionbar"><h2>闯关路线</h2><span>已通关 ${n} / 6 关</span></div>
 <div class="stops">${c.levels.map((l,i)=>{
 const k=id+'-'+i,pts=data.stars[k],r=data.runs[k]
 return `<button class="stop ${i===n?'current':''}" data-act="start:${k}" ${n<i?'disabled':''}>
 <b>${n<i?icon('lock',18):pad(i+1)}</b>
 <strong>${esc(l.title)}</strong>
 <span>${r?'继续 · '+(5-r.todo.length)+'/5':pts?stars(pts):i===n?'开始闯关':'待解锁'}</span>${icon('arrow',17)}</button>`
 }).join('')}</div><footer>每关 5 题，全部答对后解锁下一关。已过关的站点可以重玩摘星。</footer></div>`)
}
function start(k,ref){
 const [id,i]=k.split('-')
 subject=byId(id);stage=+i;key=k
 if(!ref){data.last=k;save()}
 const l=subject.levels[stage],r=data.runs[k]
 const pos=ref?+ref.split('-')[2]:r?.todo[0]??0
 const q=l.qs[pos]
 const order=mix(q[2].length)
 if(q[0]==='o'&&order.every((v,i)=>v===i))order.reverse()
 play={q,ref,order,chosen:[],submitted:false}
 const tag={s:'单选题',m:'多选题 · 选两项',o:'排序题 · 依次点击',f:'填空题'}[q[0]]
 page(`<div class="narrow quiz" style="--c:${subject.color}">
 ${ref?back('错题本','wrong'):back(subject.name+' · 闯关路线','route:'+id)}
 <section class="panel">
 <div class="qhead">${line(subject)}<b>${subject.name} · ${l.title}</b><small>${ref?'错题重练':r?.seen===5?'回练 · 余 '+r.todo.length+' 题':'第 '+(pos+1)+' / 5 题'}</small></div>
 ${ref?'':`<div class="track"><div style="width:${20*(5-(r?.todo.length??5))}%"></div></div>`}
 <details class="tip" ${!ref&&!r?'open':''}><summary>${icon('bulb',18)} 考点速记 ${icon('arrow',16)}</summary><p>${esc(l.tip)}</p></details>
 <div class="qtype">${tag}</div>
 <h2 class="prompt">${esc(q[1])}</h2>
 ${q[4]?`<div class="audio"><audio controls preload="metadata" aria-label="播放听力" src="${q[5]}"></audio><details><summary>查看原文</summary>${esc(q[4])}</details></div>`:''}
 <form id="response">
 <div id="choices">${q[0]==='f'?'<input aria-label="你的答案" maxlength="120" placeholder="输入你的答案" autocomplete="off" required>':''}</div>
 <div id="result" aria-live="polite"></div>
 <div class="actions"><button class="primary" id="submit" disabled>提交答案 ${icon('next')}</button></div>
 </form></section></div>`,ref?'wrong':'home')
 $('#response').onsubmit=e=>{e.preventDefault();submit()}
 if($('#choices input'))$('#choices input').oninput=paint
 paint()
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
 if(ref){if(ok)data.wrong=data.wrong.filter(k=>k!==ref)}
 else play.end=answer(data,key,ok)
 save();paint();topbar()
 const right=t==='m'?items.slice(0,2).join('、'):t==='o'?items.join(' → '):items[0]
 $('#result').innerHTML=`<div class="feedback ${ok?'correct':'bad'}">
 <strong>${icon(ok?'ok':'close')}${ok?(ref?'答对了，已移出错题本':'答对了！'):(ref?'再想一想，已保留在错题本':'答错了，稍后再练')}</strong>
 ${!ok||t==='o'?'<b>参考答案　'+esc(right)+'</b>':''}<p>${esc(why)}</p></div>`
 $('.actions').innerHTML=button((ref?(ok?(data.wrong.length?'下一道错题':'完成复习'):'重新作答'):play.end?'查看成绩':'下一题')+icon('next'),'advance','primary')
 $('.actions button').type='button';$('.actions button').focus({preventScroll:true})
 $('.actions').scrollIntoView({block:'nearest'})
}
function advance(){
 if(play.ref){
  const next=data.wrong.includes(play.ref)?play.ref:data.wrong[0]
  return next?retry(next):wrong()
 }
 if(!play.end)return start(key)
 const c=subject,final=stage===5
 page(`<div class="narrow finish panel">${stamp(c)}<h1>${final?c.name+'全线通关！':'顺利到站！'}</h1>
 ${stars(play.end.stars,45)}
 <h2>${stage+1} / 6　${esc(c.levels[stage].title)}</h2>
 <p>首次答对 ${play.end.hits} / 5 题 · 本关最佳 ${data.stars[key]} 星</p>
 <div class="actions">${button('返回路线','route:'+c.id,'light')}${button('再玩一次','start:'+key,'light')}${final?button('查看成就','awards','primary'):button('下一关'+icon('next'),'start:'+c.id+'-'+(stage+1),'primary')}</div></div>`)
}
function wrong(){
 page(`<div class="narrow">${back('学科大厅','home')}<div class="sectionbar"><h2>错题本 · ${data.wrong.length} 题</h2>${data.wrong.length?button('开始重练'+icon('next'),'retry:'+data.wrong[0],'primary'):''}</div>
 ${data.wrong.length?'<p>在这里重新答对，题目就会移出错题本。</p>'+data.wrong.map(ref=>{
 const [id,i,j]=ref.split('-'),c=byId(id),l=c.levels[i]
 return button(line(c)+' <b>'+c.name+' · '+esc(l.title)+'</b><div>'+esc(l.qs[j][1])+'</div>','retry:'+ref,'panel entry')
 }).join(''):`<div class="finish panel">${icon('book',52)}<h2>错题本已清空</h2><p>闯关时答错的题目会自动收录到这里。</p>${button('去闯关'+icon('next'),'home','primary')}</div>`}</div>`,'wrong')
}
function retry(ref){start(ref.slice(0,-2),ref)}
function awards(){
 page(`${back('学科大厅','home')}<div class="sectionbar"><h2>我的成就</h2><strong>通关 ${won()} / 66　·　星星 ${total()} / 198</strong></div>
 <p>每条线路全部通关，点亮对应的学科徽章。集满 18 颗星可获得满星标记。</p>
 <div class="grid">${courses.map(c=>{
 const n=completed(c),s=c.levels.reduce((sum,_,i)=>sum+(data.stars[c.id+'-'+i]||0),0)
 return button(stamp(c)+'<strong>'+c.name+'</strong><p>'+(n===6?s===18?'满星达成':'全线通关':'已通关 '+n+'/6')+' · '+s+' 星</p>','route:'+c.id,'panel badge '+(n<6?'dim':''))
 }).join('')}</div>`,'awards')
}
function help(){
 info.innerHTML=`<div class="sectionbar"><h2>乘车指南</h2>${button('关闭'+icon('close',16),'close')}</div>
 <h3>如何闯关？</h3><p>选一门学科，从第一站出发。单选选一项，多选选两项，排序按顺序逐个点击，再点可取消。填空请按题目要求输入。</p>
 <h3>如何拿满星？</h3><p>每关 5 题，答错后会再次出现，全部答对才能过关。首轮答对 0–2 题得 1 星，3–4 题得 2 星，5 题得 3 星。重玩保留最高星级。</p>
 <h3>进度存在哪里？</h3><p>提交答案后自动保存在当前浏览器。换设备、移动文件、使用隐私模式或清理数据可能丢失进度。错题只在错题本里重练答对后移除。</p>
 <h3>复习范围</h3><p>参考<a href="https://szeb.sz.gov.cn/home/xxgk/flzy/zcfgjjd/zcfg/fwxsjz/content/post_11245012.html" target="_blank" rel="noopener">深圳市中考改革实施意见</a>及<a href="https://szeb.sz.gov.cn/szzkw/zkgg/zkxx/content/post_12687196.html" target="_blank" rel="noopener">2026 年招生通知</a>，物理、化学各含实验知识。地理已完成并保留，未含生物学。练习为原创选编，星星仅代表游戏进度。听力内置合成语音，口语、体育、写作和实验仍需线下练习。</p>`
 info.showModal()
}
function resume(){
 const last=data.last
 if(last&&data.runs[last])return start(last)
 const c=last&&byId(last.split('-')[0])
 const next=c&&completed(c)<6?c:courses.find(x=>completed(x)<6)
 if(next)return start(next.id+'-'+completed(next))
 awards()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]')
 if(!b||b.disabled)return
 const [a,v]=b.dataset.act.split(':')

 const actions={home:()=>lobby(),wrong,awards,route,start,help,close:()=>info.close(),filter:n=>{filter=+n;lobby(false)},pick:n=>choose(+n),advance,retry,resume}
 actions[a](v)
})
lobby()
if(offline)notice('浏览器未开放本地存储，进度仅在本次打开期间有效。')


// Android 外壳通过此函数判断系统返回键是否已由网页处理。
window.gameBack=()=>{
 if(info.open){info.close();return true}
 const b=$('main .back')||$('.finish [data-act^="route:"]')
 if(!b)return false
 b.click()
 return true
}
