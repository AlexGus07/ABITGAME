'use strict'
const {open,enter}=require('./browser.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const folder=process.argv[2]||'game'
 const browser=await require('playwright').chromium.launch({channel:'chrome',args:['--mute-audio']})
 const errors=[],page=await browser.newPage({offline:true,viewport:{width:1366,height:768}})
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(require('url').pathToFileURL(require('path').resolve(folder,'First-Business-5.2-Qwen.html')).href)
 const click=selector=>page.locator(selector+':visible').first().click({timeout:6500})
 const a=k=>click('[data-a="'+k+'"]'),ui=k=>click('[data-ui52="'+k+'"]')
 const shot=k=>page.screenshot({path:'evidence/'+folder+'-overview-'+k+'.png'})
 const idle=async()=>{await page.waitForFunction(()=>routes52.q.length===0);await page.waitForTimeout(125)}
 const work=async()=>{if(await page.locator('[data-a=speedUp]:visible').count())await a('speedUp');await idle()}
 try{
 if(await page.locator('[data-skip]:visible').count())await click('[data-skip]')
 await page.locator('[data-ui52=saveProfile]').waitFor()
 if(await page.locator('[data-say=mute]:visible').count())await click('[data-say=mute]')
 await ui('saveProfile');await page.waitForTimeout(1900)
 await ui('find');await page.waitForTimeout(900);await shot('first')
 await click('#queue52 .pace52')
 await click('.loc[data-node="rent_02"]')
 await a('register')
 await a('form:0');await a('regime:0')
 await page.locator('[data-field=okved]').selectOption('0')
 await page.locator('[data-field=packet]').check()
 await a('apply');await work()
 await ui('go');await a('openAccount')
 await a('clause:1')
 for(let j=0;j<7;j++)await a('termPick:'+j)
 await a('amend:fixed');await a('launch');await work()
 console.log('Open',await page.evaluate(()=>[s.phase,s.code,voice52.count]))
 for(let w=1;w<=4;w++){
  await idle()
  for(let n=0;n<12;n++){
   if((await page.locator('#goal52 .go52').innerText()).includes('итогам'))break
   const step=await page.locator('#goal52 h3').innerText()
   console.log(w,step)
   await ui('go');await idle()
   if(await page.locator('[data-ui52="chapter:0"]:visible').count())await ui('chapter:0')
   else if(await page.locator('#modal :is([data-a="path:1"],[data-a="common:1"]):visible').count()){await click('#modal :is([data-a="path:1"],[data-a="common:1"])');await work()}
   else if(await page.locator('#modal [data-a="reserve:2"]:visible').count())await a('reserve:2')
   else await a('confirm')
  }
  await ui('go');await a('turn')
  await page.waitForTimeout(350)
  if(await page.locator('[data-a=skipArea]:visible').count())await a('skipArea')
  if(!(await page.evaluate(()=>document.body.classList.contains('sheetOpen')))&&w<4)await ui('go')
  console.log('Closed',await page.evaluate(()=>[s.phase,s.week,tot().cash,tot().profit]))
  await shot(w)
  if(w<4)await a('next')
 }
 assert.equal(await page.evaluate(()=>s.phase),'final')
 await page.reload();await page.waitForFunction(()=>s.phase==='final'&&!!window.city3D)
 await ui('go');await page.waitForFunction(()=>['defense','tax'].includes(dialog))
 await shot('final')
 assert.deepEqual(errors,[]);console.log('PASS')
 }catch(err){
 console.error(err.message.slice(0,480),await page.evaluate(()=>[dialog,s.phase,[...document.querySelectorAll('button')].filter(el=>el.offsetWidth&&el.getBoundingClientRect().right>0).map(e=>e.dataset.a||e.dataset.ui52).filter(Boolean).slice(-45)]))
 await shot('stop');process.exitCode=1
 }finally{await browser.close()}
})()
