'use strict'
const {open,enter}=require('./browser.cjs'),{start}=require('./bench.cjs'),assert=require('node:assert/strict')
const folder=process.argv[2]||'game',prefix=process.argv[3]||folder
;(async()=>{
 const {browser,page,errors}=await open(folder)
 try{
 await start(page)
 const shot=async label=>{await page.waitForTimeout(540);await page.screenshot({path:'evidence/'+prefix+'-'+label+'.png'})}
 await page.evaluate(async()=>{
  const r=rr.render
  rr.render=function(o,c){window.live={o,c};return r.call(this,o,c)}
  city3D.redraw()
 })
 await page.waitForFunction(()=>window.live)
 for(const [name,x,z] of [['bank',3.3,.57],['mfc',-10.4,7.44],['studio',-1.9,1.58],['sun',-5.3,9.86],['shade',-7.5,-.4]]){
  const valid=await page.evaluate(([x,z])=>{
   const [a,b]=paths.pos(paths.nearest(x,z))
   Object.assign(street.me,{x:a,z:b,dir:Math.PI});window.dispatchEvent(new Event('resize'));city3D.redraw()
   return [a,b,paths.valid(a,b)]
  },[x,z])
  console.log(name,valid)
  await shot(name)
 }
 for(const q of ['low','high','balanced']){
  await page.evaluate(q=>{cityView.choose(q);quality()},q)
  await page.waitForTimeout(260)
  const size=await page.evaluate(()=>[rr.domElement.width,rr.domElement.height])
  console.log(q,size)
 }
 await page.evaluate(()=>{street.exit();restart(true,'2408');skip()})
 const openShop=async (id,place,assets=[])=>{
   await page.evaluate(([id,place,assets])=>{
    closeModal();closeSheet()
    s={...E.start(id,'2408',true),profile52:s.profile52,fiscal:true,account:true,opened:true,phase:'plan',place,form:0,taxMode:0,assets}
    s.story=E.weekStory(s)
    render();district.aim('rent_0'+(place+1));district.control('finish')
   },[id,place,assets])
   await page.waitForTimeout(220)
   const result=await page.evaluate(()=>({visible:live.o.children.filter(c=>c.name.startsWith('Маркиза')&&c.visible).map(c=>c.name),phase:s.phase,draws:rr.info.render.calls}))
   if(folder!=='original'){
    assert.equal(result.visible.length,assets.length?2:3)
    assert.ok(result.draws>0)
   }
   return result
 }
 for(let id=0;id<10;id++){
   console.log(id,await openShop(id,id%3))
   if(id<3)await shot('shop'+id)
 }
 for(const item of ['patio','counter','branch']){
  console.log(item,await openShop(0,1,[item]))
  await shot(item)
 }
 await openShop(0,1)
 await page.evaluate(()=>{s=E.advance(s);render();district.control('finish')})
 await shot('result')
 await page.evaluate(()=>{show('reports')})
 await shot('reports')
 await page.evaluate(()=>{closeModal();restart();district.reset();district.control('finish')})
 await page.setViewportSize({width:390,height:844})
 await shot('mobile')
 await page.evaluate(()=>profile52.open())
 await shot('mobileProfile')
 await page.locator('[data-fit="gender:0"]').click()
 await page.locator('[data-ui52=saveProfile]').click()
 await page.evaluate(()=>{document.querySelector('[data-a="pick:0"]').click();street.enter()})
 await shot('mobileWalk')
 await page.evaluate(()=>street.exit())
 await page.reload()
 await page.waitForFunction(()=>window.city3D)
 assert.equal(await page.evaluate(()=>s.profile52.gender),0)
 assert.deepEqual(errors,[])
 console.log('Scene transitions + reload PASS')
 }finally{await browser.close()}
})()
