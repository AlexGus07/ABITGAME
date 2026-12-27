const {open,enter}=require('./browser.cjs')
const folder=process.argv[2]||'game'
;(async()=>{
 const {browser,page,errors}=await open(folder)
 try{
 await enter(page)
 for(const [width,height] of [[1366,768],[320,640],[390,844],[768,1024]]){
  await page.setViewportSize({width,height})
  await page.evaluate(()=>{skip();closeSheet();trip('pier')})
  await page.waitForTimeout(280)
  const hit=await page.locator('[data-a=skipArea]').evaluate(el=>{
   const b=el.getBoundingClientRect(),at=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)
   return el.contains(at)?'ok':at?.outerHTML.slice(0,100)
  })
  console.log(width,hit)
  if(width===1366||width===320)await page.screenshot({path:'evidence/'+folder+'-trip-'+width+'.png'})
  if(hit!=='ok')process.exitCode=1
  else{
   await page.locator('[data-a=skipArea]').click()
   if(!await page.evaluate(()=>document.body.classList.contains('sheetOpen')))process.exitCode=1
  }
 }
 if(errors.length)process.exitCode=1
 }finally{await browser.close()}
})()
