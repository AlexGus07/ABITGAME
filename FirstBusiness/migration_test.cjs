const {open,enter}=require('./browser.cjs'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict')
/** Transfer an actual unmodified 5.2 export in an isolated offline session. */
;(async()=>{
 for(const ed of ['','-Demo','-Neutral']){
 const {browser,page,errors}=await open('original',ed,undefined,()=>localStorage.setItem('artem.lite','true'))
 try{
 await enter(page)
 const expected=await page.evaluate(()=>{
  s={...E.start(0,'2408',true),profile52:s.profile52,fiscal:true,account:true,opened:true,phase:'plan',place:1,form:0,taxMode:0}
  s.story=E.weekStory(s);Object.assign(d(),{price:420,ads:[5000,0,0,0],reserve:2,filed:true});s=E.advance(s);render();street.enter();show('backup')
  return JSON.stringify([s.code,s.phase,s.week,s.profile52,s.draft,s.results,s.ledger,tot()])
 })
 const event=page.waitForEvent('download')
 await page.locator('[data-lab=savefile]').click()
 const file=await (await event).path()
 const dest=await browser.newPage({offline:true})
 dest.on('pageerror',e=>errors.push(e.message))
 await dest.addInitScript(()=>{localStorage.setItem('firstbiz.opened.v5','yes');localStorage.setItem('artem.audio','false')})
 await dest.goto(pathToFileURL(path.resolve(process.argv[2]||'game','First-Business-5.2-Qwen'+ed+'.html')).href)
 await dest.locator('[data-ui52=saveProfile]').click()
 await dest.evaluate(()=>show('backup'))
 await dest.locator('#loadGame').setInputFiles(file)
 await dest.waitForFunction(()=>s.phase==='result',null,{timeout:5000})
 for(let i=0;i<2;i++){
  const actual=await dest.evaluate(()=>JSON.stringify([s.code,s.phase,s.week,s.profile52,s.draft,s.results,s.ledger,tot()]))
  assert.equal(actual,expected)
  assert.equal(await dest.evaluate(()=>undo?.phase==='plan'&&!document.body.classList.contains('onFoot')),true)
  if(!i)await dest.reload()
 }
 assert.deepEqual(errors,[])
 console.log(ed||'Main','PASS clean import and reload, decisions, totals, ledger, overview')
 }finally{await browser.close()}
 }
})()
