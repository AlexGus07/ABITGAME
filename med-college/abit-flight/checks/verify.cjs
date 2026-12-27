const {chromium}=require('playwright')
const assert=require('node:assert/strict'),fs=require('node:fs')
const url='http://127.0.0.1:8290/'
const models=['heart','scope','pressure','bottle']
const log=(...args)=>console.log(...args)
const data=p=>p.evaluate(()=>JSON.parse(document.querySelector('#stage').dataset.flight))
async function run(b,width,height){
 const mobile=width<600, errors=[]
 const p=await b.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile})
 p.setDefaultTimeout(7500)
 p.on('pageerror',err=>errors.push(err.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.addInitScript(()=>{
  window.events=[]
  addEventListener('animationstart',e=>{
   if(e.animationName!=='glass-in')return
   const target=e.target
   events.push({section:target.closest('section')?.id,tag:target.tagName,name:target.className,t:Math.round(performance.now()),top:Math.round(target.getBoundingClientRect().top),y:scrollY})
  })
 })
 await p.goto(url+'?audit')
 await p.waitForSelector('body.flight.intro')
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#stage').dataset.flight).intro===1)
 assert.equal(await p.locator('.turn,#replay,[title*="Заново"],[aria-label*="Повернуть модель"]').count(),0)
 const canvas=await p.locator('canvas').elementHandle()
 const initial=await data(p)
 const travel=[],samples=[]
 const wheel=async dy=>{
  const y=await p.evaluate(()=>scrollY)
  await p.mouse.wheel(0,dy)
  await p.waitForFunction(y=>scrollY!==y,y)
  await p.waitForFunction(()=>Math.abs(JSON.parse(document.querySelector('#stage').dataset.flight).progress*document.querySelector('#stage').offsetHeight-scrollY)<.001)
  await p.waitForTimeout(100)
  const frame=await data(p)
  for(const name of models) assert.deepEqual(frame.models[name].position,initial.models[name].position)
  assert(await canvas.evaluate(c=>c===document.querySelector('canvas')&&Math.abs(c.getBoundingClientRect().top)<1))
  travel.push([frame.progress,...frame.camera])
  return frame
 }
 const half=height/2
 await p.mouse.move(width*.58,height*.36)
 for(let i=0;i<4;i++){
  await wheel(half)
  if(i===1)await p.screenshot({path:'checks/transition-'+width+'.jpg'})
  const f=await wheel(half)
  assert.equal(f.progress,i+1)
  samples.push(f.camera)
  await p.waitForTimeout(1070)
  const info=p.locator('.info').nth(i)
  assert(await info.evaluate(el=>[el,...el.querySelectorAll('h2,p,span,.btn')].every(node=>getComputedStyle(node).opacity==='1')))
  assert(await info.evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('.dock').getBoundingClientRect().top+1))
  if(!mobile){
   await p.mouse.move(20,155)
   await p.waitForFunction(()=>JSON.parse(document.querySelector('#stage').dataset.flight).aim.x<-.2)
   await p.mouse.move(width-22,height*.78)
   await p.waitForFunction(()=>JSON.parse(document.querySelector('#stage').dataset.flight).aim.x>.2)
  }
  const target=p.locator('.object').nth(i)
  const box=await target.boundingBox()
  const x=box.x+box.width/2,y=box.y+box.height/2
  if(mobile)await p.touchscreen.tap(x,y)
  else await p.mouse.click(x,y)
  assert.equal(await target.getAttribute('aria-pressed'),'true')
  await p.waitForFunction(name=>JSON.parse(document.querySelector('#stage').dataset.flight).levels[name]>.4,models[i])
  assert.deepEqual((await data(p)).camera,f.camera)
  await p.keyboard.press('Escape')
  assert.equal(await target.getAttribute('aria-pressed'),'false')
  log(width,'model',models[i],f.camera)
 }
 let last=4
 while(await p.evaluate(()=>scrollY+innerHeight<document.documentElement.scrollHeight-1)){
  const frame=await wheel(Math.round(height*.39))
  assert(frame.progress>last)
  last=frame.progress
 }
 await p.waitForTimeout(1200)
 await p.screenshot({path:'checks/contacts-'+width+'.jpg'})
 const down=await p.evaluate(()=>events)
 for(const id of ['specialties','scope','pressure','bottle']){
  const seq=down.filter(row=>row.section===id)
  const times=['H2','P','SPAN','A'].map(name=>seq.find(it=>it.tag===name)?.t)
  assert(times.every((t,i)=>t&&(!i||t>=times[i-1])),JSON.stringify(seq))
 }
 const location=down.filter(e=>e.section==='location')
 assert(location.find(it=>it.name==='map').t>location.find(it=>it.tag==='P').t)
 const tail=await p.evaluate(()=>scrollY-4*innerHeight)
 await wheel(-tail)
 for(let i=3;i>=0;i--){
  if(i!==3){await wheel(-half);await wheel(-half)}
  assert.deepEqual((await data(p)).camera,samples[i])
  assert(await p.locator('.info').nth(i).evaluate(el=>getComputedStyle(el).opacity==='1'))
 }
 await wheel(-height)
 assert.deepEqual((await data(p)).camera,initial.camera)
 await p.waitForTimeout(320)
 const reverse=await p.evaluate(()=>events.length)
 assert.equal(reverse,down.length)
 log(width,'reveals',down.length,'repeat',reverse-down.length,'map',location.map(x=>[x.name||x.tag,x.t]))
 for(const page of ['admission','documents']){
  await p.goto(url+page+'.html')
  await p.waitForTimeout(1000)
  const section=p.locator('.step').first()
  assert(await section.evaluate(el=>el.offsetHeight>innerHeight&&['once','done'].includes(el.dataset.enter)))
  if(page==='admission'){
   await p.locator('[data-choice=bottle]').click()
   assert(await p.locator('[data-panel=bottle]').isVisible())
  }else{
   await p.locator('#fknz [data-filter=license]').click()
   assert(await p.locator('#fknz .document:visible').evaluateAll(a=>a.length&&a.every(el=>el.dataset.category==='license')))
  }
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 for(const page of ['','admission.html','documents.html']){
  await p.goto(url+page)
  assert.equal(await p.locator('canvas,[data-enter]').count(),0)
  if(!page)assert.equal(await p.locator('.chapter .static:visible').count(),4)
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('main a,main p,main h1,main h2,main button')].filter(el=>el.getClientRects().length&&getComputedStyle(el).opacity==='0').map(el=>el.textContent)),[])
  assert.equal(await p.evaluate(()=>document.getAnimations().length),0)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.addInitScript(()=>Object.defineProperty(window,'WebGL2RenderingContext',{value:undefined}))
 await p.goto(url+'#specialties')
 await p.waitForTimeout(1200)
 assert.equal(await p.locator('canvas').count(),0)
 assert.equal(await p.locator('.chapter .static:visible').count(),4)
 assert(await p.locator('.info').first().evaluate(el=>getComputedStyle(el).opacity==='1'))
 log(width,'admission, documents, reduced and fallback OK',errors)
 assert.deepEqual(errors,[])
 fs.writeFileSync('checks/audit-'+width+'.json',JSON.stringify({down,reverse,travel,errors},null,2))
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{const results=await Promise.allSettled([run(b,1440,900),run(b,390,844)])
 for(const res of results)if(res.status==='rejected'){console.error(res.reason);process.exitCode=1}
 }finally{await b.close()}
})()
