'use strict'
// Use separate in-memory profiles. Never read or replace a player's actual data.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url'),path=require('node:path')
const assert=require('node:assert/strict')
/** Reproduce the original startup exception, then verify both recovery paths after two reloads. */
async function check(browser,edition,folder){
 const page=await browser.newPage({offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 try{
  await page.addInitScript(()=>{
   localStorage.setItem('firstbiz.opened.v5','yes')
   localStorage.setItem('district.reduce','true');localStorage.setItem('artem.lite','true')
   localStorage.setItem('artem.audio','false')
  })
  await page.goto(pathToFileURL(path.resolve(folder,'First-Business-5.2-Qwen'+edition+'.html')).href)
  await page.waitForFunction(()=>!cityIntro.active);assert.deepEqual(errors,[])
  const data=await page.evaluate(()=>{
   profile52.open();document.querySelector('[data-ui52=saveProfile]').click()
   const sample={...E.start(0,'2408',true),profile52:s.profile52,fiscal:true,account:true,opened:true,phase:'plan',place:1,form:0,taxMode:0}
   sample.story=E.weekStory(sample)
   const complete=E.advance(sample),damaged=E.clone(complete)
   delete damaged.draft.ads
   const raw=JSON.stringify({s:damaged})
   localStorage.setItem(key+'.backup',JSON.stringify({s:complete}))
   localStorage.setItem(key,raw)
   return {raw,ledger:complete.ledger,profile:complete.profile52}
  })
  await page.reload();await page.waitForFunction(()=>!cityIntro.active)
  if(folder==='original'){
   console.log(edition||'Main','original',errors)
   assert.ok(errors.length>0)
   return
  }
  for(const first of [true,false]){
   const restored=await page.evaluate(()=>({code:s.code,phase:s.phase,ledger:s.ledger,profile:s.profile52,raw:localStorage.getItem(key+'.invalid'),notice:document.querySelector('#toast').textContent}))
   assert.equal(restored.code,'2408');assert.equal(restored.phase,'result')
   assert.deepEqual(restored.ledger,data.ledger);assert.deepEqual(restored.profile,data.profile)
   assert.equal(restored.raw,data.raw)
   if(first){assert.match(restored.notice,/резервная копия/i);await page.reload()}
  }
  await page.evaluate(raw=>{localStorage.removeItem(key+'.backup');localStorage.removeItem(key+'.invalid');localStorage.setItem(key,raw)},data.raw)
  await page.reload();await page.waitForFunction(()=>!cityIntro.active)
  const fresh=await page.evaluate(()=>({phase:s.phase,raw:localStorage.getItem(key+'.invalid'),notice:document.querySelector('#error52')?.textContent,dialog}))
  assert.equal(fresh.phase,'pick');assert.equal(fresh.dialog,'identity52')
  assert.equal(fresh.raw,data.raw);assert.match(fresh.notice,/из файла/i)
  await page.locator('[data-ui52=saveProfile]').click()
  await page.reload();await page.waitForFunction(()=>!cityIntro.active)
  assert.equal(await page.evaluate(()=>!!s.profile52&&s.phase==='pick'),true)
  await page.waitForFunction(()=>!cityIntro.active);assert.deepEqual(errors,[])
  console.log(edition||'Main',folder,'PASS backup, exact ledger and profile, damaged bytes, reload, no backup, warning, new session')
 }finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-webgl','--mute-audio']})
 try{for(const edition of ['','-Demo','-Neutral'])for(const folder of ['original','game'])await check(browser,edition,folder)}
 finally{await browser.close()}
})()


