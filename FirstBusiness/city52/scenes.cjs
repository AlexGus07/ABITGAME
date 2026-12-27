'use strict'
const {open,enter}=require('./browser.cjs'),{start}=require('./bench.cjs'),assert=require('node:assert/strict')
const folder=process.argv[2]||'game',prefix=process.argv[3]||folder
;(async()=>{
 const {browser,page,errors}=await open(folder)
 try{
 await start(page)
 const shot=async label=>{await page.waitForTimeout(540);await page.screenshot({path:'city52/'+prefix+'-'+label+'.png'})}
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
 await page.evaluate(()=>{skip()})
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
 assert.deepEqual(errors,[]);console.log('PASS')}finally{await browser.close()}})()
