const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs')
const targets=require('./targets.json')
const url=require('node:url').pathToFileURL(process.cwd()+'/index.html').href
fs.mkdirSync('.check',{recursive:true})
;(async()=>{
 const b=await chromium.launch()
 try{
 const p=await b.newPage({hasTouch:true,viewport:{width:390,height:844},isMobile:true})
 const err=[]
 p.on('pageerror',e=>err.push(e.message))
 p.setDefaultTimeout(5500)
 const tap=async k=>p.locator('[data-act="'+k+'"]').first().tap()
 const prompt=()=>p.locator('.prompt').innerText()
 await p.context().setOffline(true)
 await p.goto(url)
 await p.evaluate(()=>localStorage.setItem('sz-express-v1',JSON.stringify({stars:{'math-0':3},runs:{'math-1':{todo:[1,2,3,4],hits:1,seen:1}},wrong:['physics-4-1'],last:'math-1'})))
 await p.reload()
 a.equal(await p.locator('.score').innerText(),'3')
 await tap('resume')
 a.match(await p.locator('.qhead').innerText(),/2 \/ 5/)
 a.match(await prompt(),/5−2x/)
 await tap('route:math')
 a.equal(await p.locator('.stop').count(),targets.math)
 await p.locator('.units button').nth(4).tap()
 a.equal(await p.locator('.stop').count(),5)
 await p.locator('#find').fill('三角形')
 a.ok(await p.locator('.stop').count()>=2)
 await p.locator('#find').fill('zzzNORESULT')
 await tap('resetTopics:math')
 await p.locator('.tools label').tap()
 a.equal(await p.locator('.stop').count(),targets.math-1)
 await tap('start:math-35')
 a.ok(await prompt())
 await p.reload()
 await tap('resume')
 a.equal(await p.evaluate(()=>key),'math-35')
 console.log('PASS v1 migration, topic search, filters, 2-digit station and resume')
 await tap('route:math')
 await tap('start:math-0')
 const first=await prompt()
 a.match(first,/−4²/)
 await tap('swap')
 const second=await prompt()
 a.notEqual(first,second)
 a.match(second,/−5²/)
 await p.reload()
 await tap('resume')
 a.equal(await prompt(),second)
 await tap('pick:1')
 await p.locator('#submit').tap()
 a.ok(await p.locator('.feedback.bad').count())
 a.match(await p.locator('.feedback').innerText(),/−18|-18/)
 await tap('wrong')
 await tap('group:math')
 a.equal(await p.locator('.entry').count(),1)
 await tap('retry:math-0-0')
 a.equal(await prompt(),second)
 await tap('swap')
 a.notEqual(await prompt(),second)
 await tap('pick:0')
 await p.locator('#submit').tap()
 a.equal(await p.locator('.feedback.correct').count(),1)
 await tap('advance')
 a.match(await p.locator('main').innerText(),/数学错题已清空/)
 await tap('group:physics')
 await tap('retry:physics-4-1')
 a.equal(await p.evaluate(()=>play.ref),'physics-4-1')
 console.log('PASS new numbers, refresh stability, original mistake, variant correction')
 const diagrams=await p.evaluate(()=>{
  let n=0
  for(const ref of ['math-3-0','math-3-1','math-3-2','math-3-3','math-3-4','math-5-3']){
   for(let i=0;i<4;i++){
    start(ref.slice(0,-2),ref,i)
    const svg=document.querySelector('.drawing svg')
    if(!svg||!svg.getBBox().width||/NaN|undefined/.test(svg.innerHTML))throw Error('图形渲染失败 '+ref)
    if(ref==='math-3-0'&&!svg.textContent.includes(play.q[1].match(/\d+(?:\.\d+)?/g)[1]+' m'))throw Error('坡高不同步')
    n++
   }
  }
  return n
 })
 a.equal(diagrams,24)
 console.log('PASS geometry: 6 diagrams × 4 datasets')
 const charts=await p.evaluate(()=>{
  let n=0
  for(const ref of ['math-41-3','math-46-0','math-46-4','math-48-0','math-49-2','math-49-3','physics-39-0','physics-43-3','physics-47-2']){
   const station=ref.slice(0,-2)
   start(station,ref,0)
   const forms=[play.base,...(play.base[6]||[])]
   const figures=new Set()
   for(let i=0;i<forms.length;i++){
    start(station,ref,i)
    const svg=document.querySelector('.drawing svg')
    if(!svg||/NaN|undefined/.test(svg.innerHTML)||!svg.getBBox().width)throw Error('配图失败 '+ref)
    figures.add(svg.innerHTML)
    const {x,y,width,height}=svg.getBBox()
    if(x<0||y< -2||x+width>341||y+height>171)throw Error('图形超界 '+ref+' '+JSON.stringify({x,y,width,height}))
    const text=Array.from(svg.querySelectorAll('text')).map(t=>t.textContent)
    if(ref==='math-49-3'){
     const match=play.q[1].match(/柱高依次为 (.+?)。/)
     if(!match||text.slice(1,5).join('、')!==match[1])throw Error('直方图不同步')
    }
    if(ref==='physics-47-2'){
     const tick=Number(play.q[1].match(/偏 (\d+) 格/)[1])
     const path=svg.querySelector('[stroke-dasharray]')
     if(!path||Math.abs(path.getPointAtLength(path.getTotalLength()).x-(170+122*Math.sin((tick-15)*Math.PI/48)))>.1)throw Error('电压表指针')
    }
    n++
   }
   if(figures.size!==forms.length)throw Error('配图未跟随换数 '+ref)
  }
  return n
 })
 a.equal(charts,21)
 console.log('PASS 9 new charts, 21 datasets')
 const counts=await p.evaluate(async()=>{
  let variants=0,audios=0
  for(const c of courses){
   for(const [i,l] of c.levels.entries())for(const [j,q] of l.qs.entries()){
    const k=c.id+'-'+i
    if(q[4]){
     start(k,k+'-'+j)
     const audio=document.querySelector('audio')
     await audio.play()
     if(audio.duration<=1)throw Error('audio duration')
     audio.pause()
     audios++
    }
    if(!q[6])continue
    start(k,k+'-'+j,0)
    for(const change of q[6]){
     swap()
     if(document.querySelector('.prompt').textContent!==change[1])throw Error('换题错误 '+k)
     const [t,,items,why]=change
     if(t==='f'){
      const inp=document.querySelector('#choices input')
      inp.value=items[0];inp.dispatchEvent(new Event('input'))
     }else (t==='m'?[0,1]:t==='s'?[0]:items.map((_,i)=>i)).forEach(choose)
     document.querySelector('#submit').click()
     if(document.querySelector('.feedback.correct p')?.textContent!==why)throw Error('答案或解析 '+k)
     if(document.documentElement.scrollWidth>innerWidth)throw Error('溢出 '+k)
     variants++
     start(k,k+'-'+j,play.current)
    }
   }
  }
  return {variants,audios}
 })
 a.equal(counts.audios,15)
 a.ok(counts.variants>600)
 console.log('PASS alternate forms + offline audio',counts)
 a.deepEqual(err,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
