const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs')
const size=Object.values(require('./targets.json')).reduce((sum,n)=>sum+n,0)
const url=require('node:url').pathToFileURL(process.cwd()+'/index.html').href
fs.mkdirSync('.check',{recursive:true})
;(async()=>{
 const b=await chromium.launch()
 try{
 const errors=[]
 const p=await b.newPage({viewport:{width:1360,height:850}})
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(3500)
 const btn=k=>p.locator('[data-act="'+k+'"]').first()
 await p.goto(url)
 a.equal(await p.locator('.card').count(),11)
 await btn('filter:2').click();a.equal(await p.locator('.card').count(),3)
 await btn('filter:1').click();a.equal(await p.locator('.card').count(),8)
 await btn('help').click();await p.keyboard.press('Escape')
 await btn('route:pe').click()
 a.equal(await p.locator('.stop:disabled').count(),5)
 await btn('home').click();await btn('route:chinese').click()
 await btn('start:chinese-0').click()
 a.ok(await p.locator('#submit').isDisabled())
 await btn('pick:1').click();await p.locator('#submit').click()
 a.equal(await p.locator('.bad.feedback').count(),1)
 await p.reload();await btn('resume').click()
 a.match(await p.locator('.qhead').textContent(),/2 \/ 5/)
 await btn('wrong').click();await p.locator('.entry').click()
 await btn('pick:0').focus();await p.keyboard.press('Enter')
 await p.locator('#submit').click();await btn('advance').click()
 a.equal(await p.locator('.entry').count(),0)
 console.log('PASS desktop: filter, help, locks, answer, reload, resume, notebook, keyboard')
 const m=await b.newPage({viewport:{width:390,height:845},hasTouch:true,isMobile:true})
 m.on('pageerror',e=>errors.push(e.message))
 m.setDefaultTimeout(3500)
 await m.goto(url)
 const tap=async k=>m.locator('[data-act="'+k+'"]').first().tap()
 await tap('route:english');await tap('start:english-0')
 await m.locator('audio').evaluate(a=>a.play())
 await m.waitForFunction(()=>document.querySelector('audio').currentTime>0)
 await m.locator('.audio summary').tap()
 a.match(await m.locator('.audio').innerText(),/Attention/)
 await tap('pick:0');await m.locator('#submit').tap();await tap('advance')
 await m.locator('input').fill('１５');await m.locator('#submit').tap()
 a.equal(await m.locator('.correct.feedback').count(),1)
 await m.screenshot({path:'.check/touch.png'})
 await m.setViewportSize({width:1024,height:768})
 await tap('advance')
 a.match(await m.locator('.qhead').textContent(),/3 \/ 5/)
 console.log('PASS touch: English transcript, fullwidth input, tablet rotation')
 await p.evaluate(()=>localStorage.clear());await p.reload()
 await p.setViewportSize({width:360,height:780})
 const result=await p.evaluate(()=>{
  const click=k=>document.querySelector('[data-act="'+k+'"]').click()
  function fits(){
   if(document.documentElement.scrollWidth>innerWidth)throw Error('溢出 '+app.innerText.slice(0,70))
  }
  let count=0
  fits()
  for(const c of courses){
   click('route:'+c.id);fits()
   for(let i=0;i<c.levels.length;i++){
    if(!i)click('start:'+c.id+'-0')
    for(const q of c.levels[i].qs){
     const [t,prompt,items]=q
     if(document.querySelector('.prompt').textContent!==prompt)throw Error('题目错位 '+prompt)
     fits()
     if(t==='f'){
      const input=document.querySelector('input')
      input.value=items[0];input.dispatchEvent(new Event('input'))
     }else{
      const picks=t==='o'?items.map((_,i)=>i):t==='m'?[1,0]:[0]
      if(t!=='s'){click('pick:1');click('pick:1')}
      picks.forEach(x=>click('pick:'+x))
     }
     document.querySelector('#submit').click()
     if(!document.querySelector('.feedback.correct'))throw Error('判分错误 '+prompt)
     fits();click('advance');count++
    }
    if(!document.querySelector('.finish'))throw Error('结算失败')
    if(i<c.levels.length-1)click('start:'+c.id+'-'+(i+1))
   }
   click('home')
  }
  click('awards')
  return [count,total(),won(),document.querySelectorAll('.badge:not(.dim)').length]
 })
 a.deepEqual(result,[size*5,size*3,size,11])
 await p.reload();a.equal(await p.locator('.score').innerText(),String(size*3))
 a.deepEqual(errors,[])
 console.log('PASS all DOM interactions: questions/stars/clears/badges',result,'360px no overflow, reload, 0 page errors')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
