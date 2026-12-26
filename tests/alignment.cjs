'use strict'
const {chromium}=require('playwright'),a=require('node:assert/strict')
const targets=require('./targets.json')
const url=require('node:url').pathToFileURL(process.cwd()+'/index.html').href
;(async()=>{
 const b=await chromium.launch()
 try{
 const p=await b.newPage({viewport:{width:360,height:800},hasTouch:true})
 const err=[]
 p.on('pageerror',e=>err.push(e.message))
 p.setDefaultTimeout(5000)
 const tap=async k=>p.locator('[data-act="'+k+'"]').first().tap()
 const fits=async label=>a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label)
 await p.context().setOffline(true)
 await p.goto(url)
 const saved={stars:{'math-35':3},runs:{'math-34':{todo:[3,4,0],hits:2,seen:3}},wrong:['math-34-0'],turns:{},missed:{},last:'math-34'}
 await p.evaluate(s=>localStorage.setItem('sz-express-v1',JSON.stringify(s)),saved)
 await p.reload()
 await tap('resume')
 a.match(await p.locator('.qhead').innerText(),/4 \/ 5/)
 await tap('home')
 for(const [id,n] of Object.entries(targets)){
  await tap('route:'+id)
  a.equal(await p.locator('.stop').count(),n)
  if(n===6){
   a.equal(await p.locator('.supplement').count(),0)
   await tap('home');continue
  }
  await p.locator('#added').tap()
  a.equal(await p.locator('.stop').count(),n-36)
  const first=id+'-36'
  const topic=await p.evaluate(id=>byId(id).levels[36].topics[0],id)
  await p.locator('#find').fill(topic)
  a.equal(await p.locator('[data-act="start:'+first+'"]').count(),1)
  await fits(id+' route')
  await tap('practice:'+id)
  a.equal(await p.locator('.workshop details[open]').count(),0)
  await p.locator('.workshop summary').tap()
  await p.locator('.workshop label').first().tap()
  a.match(await p.locator('#checked').innerText(),/^1 \/ /)
  await fits(id+' practice')
  a.ok(await p.evaluate(()=>window.gameBack()))
  a.equal(await p.locator('#added').getAttribute('aria-pressed'),'true')
  await tap('practice:'+id)
  await p.locator('.workshop summary').tap()
  a.ok(await p.locator('.workshop input').first().isChecked())
  a.ok(await p.evaluate(()=>window.gameBack()))
  await tap('start:'+first)
  a.ok((await p.locator('.focus-topic').innerText()).includes(topic))
  await tap('route:'+id)
  await p.locator('#added').tap()
  a.equal(await p.locator('.stop').count(),n)
  await tap('home')
 }
 const after=await p.evaluate(()=>JSON.parse(localStorage.getItem('sz-express-v1')))
 for(const f of ['stars','runs','wrong'])a.deepEqual(after[f],saved[f])
 await p.reload()
 await tap('resume')
 a.equal(await p.evaluate(()=>key),'civics-36')
 await p.goto(url+'?v=1.2.0#math-37')
 a.equal(await p.locator('.stop').count(),1)
 a.equal(await p.locator('.stop').getAttribute('data-act'),'start:math-36')
 a.equal(await p.evaluate(()=>data.last),'civics-36')
 await tap('resetTopics:math')
 a.equal(await p.locator('.stop').count(),targets.math)
 a.deepEqual(err,[])
 console.log('PASS offline 1.1 migration, seven filters and checklists, score isolation, resume, indexed links, four original routes')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
