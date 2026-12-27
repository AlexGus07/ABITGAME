'use strict'
const {open,enter}=require('./browser.cjs'),fs=require('fs')
const folder=process.argv[2]||'game'
async function walk(edition){
 const {browser,page,errors}=await open(folder,edition)
 try{
 await enter(page)
 const report=await page.evaluate(async()=>{
  skip()
  const main=paths.nearest(.1,8.65),doors=[...paths.coords],issues=[],routes=[]
  for(const [from,a] of doors)for(const [to,b] of doors){
   const route=paths.path(a,b)
   if(!route.length)issues.push([from,to,'no route'])
   for(let j=1;j<route.length;j++){
    const [x,z]=paths.pos(route[j-1]),[X,Z]=paths.pos(route[j])
    if(![0,.25,.5,.75,1].every(t=>paths.valid(x+t*(X-x),z+t*(Z-z)))){
     issues.push([from,to,'obstructed',x,z,X,Z]);break
    }
   }
   routes.push(route.length)
  }
  routes52.point(18,20)
  const bounds=routes52.q.length===0
  for(const [id] of doors.slice(0,7))routes52.enqueue(id,null)
  const max=routes52.q.length;routes52.clear()
  return {issues,connections:routes.length,bounds,max,webgl:!!window.city3D}
 })
 if(!report.webgl||report.max!==5||!report.bounds)throw Error('Failed to initialise routing')
 await page.locator('.loc[data-node=rent_02]').click()
 await page.waitForFunction(()=>s.phase==='place')
 await page.evaluate(()=>{closeSheet();closeModal()})
 await page.keyboard.press('m')
 report.keyboard=await page.evaluate(()=>!document.body.classList.contains('onFoot')&&!document.querySelector('[data-street=switch],#walkPad,#streetGuide,#streetScene,[data-lab=walk]')&&!street.enter)
 await page.evaluate(()=>{routes52.visit('bank_tower');routes52.visit('campus')})
 const queued=await page.evaluate(()=>routes52.q.length)
 await page.mouse.move(660,420);await page.mouse.down({button:'right'});await page.mouse.move(740,450,{steps:5});await page.mouse.up({button:'right'})
 if(queued!==2||await page.evaluate(()=>routes52.q.length)!==queued)throw Error('queue changed')
 console.log('2 active routes preserved')
 await page.locator('#queue52 [data-ui52=cancel]').click()
 if(await page.evaluate(()=>routes52.q.length))throw Error('cancel')
 await page.locator('#queue52 [data-ui52=speed]').click()
 if(await page.evaluate(()=>routes52.speed!==12))throw Error('speed')
 await page.evaluate(()=>{if(routes52.speed===4)routes52.pace();routes52.visit('bank_tower')})
 await page.waitForFunction(()=>!routes52.q.length)
 report.bank=await page.evaluate(()=>({dialog,point:s.spot52,expected:paths.pos(paths.coords.get('bank_tower'))}))
 report.restart=await page.evaluate(()=>{
  closeSheet();closeModal()
  routes52.visit('campus')
  const el=document.createElement('button');el.dataset.a='reset';document.body.append(el);el.click();el.remove()
  return {phase:s.phase,q:routes52.q.length,pos:[street.me.x,street.me.z],stored:s.spot52??null}
 })
 report.errors=errors
 console.log(edition,JSON.stringify(report).slice(0,1320))
 fs.writeFileSync('city52/walk'+edition+'-'+edition+'-routes.json',JSON.stringify(report,null,2))
 if(report.issues.length||errors.length||!report.keyboard||report.restart.q||report.restart.phase!=='pick'||JSON.stringify(report.bank.point)!==JSON.stringify(report.bank.expected))process.exitCode=1
 }finally{await browser.close()}
}
;(async()=>{for(const edition of (process.argv[3]?['']:['','-Neutral','-Demo']))await walk(edition)})()


