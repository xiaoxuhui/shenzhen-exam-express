const {chromium}=require('playwright')
const a=require('node:assert/strict')
const html=require('node:fs').readFileSync('feedback/form.html','utf8')
const origin='https://feedback.invalid'
const url=origin+'/feedback#q=math-0-0&v=0&release=1.3.0'
;(async()=>{
 const browser=await chromium.launch()
 try{
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:320,height:640},serviceWorkers:'block'})
  p.setDefaultTimeout(5000)
  const reports=[],errors=[],unexpected=[]
  p.on('pageerror',e=>errors.push(e.message))
  let respond
  await p.context().route('**/*',route=>{
   const r=route.request()
   if(r.url()===origin+'/feedback'&&r.method()==='GET')return route.fulfill({contentType:'text/html',body:html})
   if(r.url()===origin+'/pengcheng/api/report'&&r.method()==='POST'&&r.headers()['content-type']==='application/json'){
    reports.push(r.postDataJSON())
    return respond(route)
   }
   unexpected.push(r.url())
   return route.abort()
  })
  const open=async target=>{
   await p.goto('about:blank')
   await p.goto(target)
   a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  for(const invalid of [url.split('#')[0],url.replace('math','bad'),url.replace('v=0','v=-1'),url.replace('v=0','v='),url.replace('1.3.0','bad'),url+'&q=art-0-1']){
   await open(invalid)
   a.ok(await p.locator('form').isHidden())
   a.ok(await p.locator('#invalid').isVisible())
  }
  await open(url)
  const submit=p.getByRole('button'),note=p.locator('#note')
  const select=kind=>p.locator('[value="'+kind+'"]').check()
  const waitMessage=text=>p.locator('#status').filter({hasText:text}).waitFor()
  a.equal(await p.locator('#question').innerText(),'数学 · 第 1 关 · 第 1 题 · 数据组 1')
  a.equal(await p.locator('#version').innerText(),'版本 1.3.0')
  await submit.tap()
  a.equal(reports.length,0)
  await select('answer')
  await note.fill('甲'.repeat(121))
  a.equal((await note.inputValue()).length,120)
  a.equal(await p.locator('#count').innerText(),'120 / 120')
  await note.fill('  漏了负号  ')
  let finish
  const held=new Promise(resolve=>{finish=resolve})
  respond=async route=>{await held;return route.fulfill({status:429,json:{ok:false}})}
  const first=p.waitForRequest(origin+'/pengcheng/api/report')
  await submit.evaluate(b=>{b.click();b.click()})
  await first
  a.ok(await submit.isDisabled())
  a.ok(await note.isDisabled())
  finish()
  await waitMessage('频繁')
  a.equal(reports.length,1)
  const nonce=reports[0].nonce
  a.match(nonce,/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i)
  a.deepEqual(reports[0],{qid:'math-0-0',variant:0,release:'1.3.0',kind:'answer',note:'漏了负号',nonce})
  for(const [handler,message] of [
   [route=>route.fulfill({status:500,json:{ok:true}}),'失败'],
   [route=>route.abort(),'网络'],
   [route=>route.fulfill({json:{ok:false}}),'失败']
  ]){
   respond=handler
   await submit.tap()
   await waitMessage(message)
   a.ok(await submit.isEnabled())
   a.equal(await note.inputValue(),'  漏了负号  ')
   a.deepEqual(reports.at(-1),reports[0])
  }
  respond=route=>route.fulfill({json:{ok:true}})
  await submit.tap()
  await p.locator('#done').waitFor()
  a.deepEqual(reports.at(-1),reports[0])
  a.ok(await p.locator('form').isHidden())
  await p.setViewportSize({width:1024,height:768})
  for(const kind of ['unclear','solution','media','scope','other']){
   await open(url.replace('math-0-0&v=0','physics-12-3&v=2'))
   await select(kind)
   if(kind==='other'){
    respond=route=>route.fulfill({status:400,json:{ok:false}})
    await note.fill('原说明')
    await submit.tap()
    await waitMessage('失败')
    await note.fill('')
    respond=route=>route.fulfill({json:{ok:true}})
   }
   await submit.tap()
   await p.locator('#done').waitFor()
   const newNonce=reports.at(-1).nonce
   a.notEqual(newNonce,reports.at(-2).nonce)
   a.deepEqual(reports.at(-1),{qid:'physics-12-3',variant:2,release:'1.3.0',kind,note:'',nonce:newNonce})
  }
  a.equal(reports.length,11)
  a.deepEqual(errors,[])
  a.deepEqual(unexpected,[])
  console.log('PASS feedback form, validation, six categories, double-click protection and retries')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
