'use strict'
const {open,enter}=require('./browser.cjs'),assert=require('node:assert/strict')
const folder=process.argv[2]||'game'
;(async()=>{
 const {browser,page,errors}=await open(folder)
 try{
 await enter(page)
 console.log(await page.evaluate(()=>{
  skip()
  const profile52=s.profile52
  s={...E.start(0,'2408',true),profile52,fiscal:true,account:true,opened:true,phase:'plan',place:1,form:0,taxMode:0}
  const bad=[]
  for(let i=0;i<180;i++){
   const x=.1+Math.sin(i*Math.PI*2/180)*.92
   if(!paths.valid(x,9.36,.19))bad.push(i)
  }
  if(bad.length)throw Error('Route crosses obstacle '+bad);return {bad}
 }))
 for(let w=1;w<=4;w++){
  const report=await page.evaluate(w=>{
   if(w>1)s=E.following(s)
   s.story=E.weekStory(s)
   Object.assign(d(),story52.draft(s,story52.brief(s).opts[0]),{path:1,common:1,price:360,team:[true,true,false],filed:true,reserve:2,ads:[5000,0,0,0]})
   render();show('districts')
   const ready=neighborhoods(s)
   if(w===2||w===3){
    const button=modal.querySelector(w===2?'[data-a="area:shore"]':'[data-a="area:cluster"]')
    if(!button)throw Error('Missing district on week '+w+JSON.stringify(ready))
    button.click()
   }
   closeModal();closeSheet()
   const r=E.simulate(s)
   if(r.shortage)throw Error('Shortage')
   s=E.advance(s);render()
   const loc=w===1?'pier':'hub'
   district.aim(loc);district.control('finish')
   return {w,sales:r.sales,profit:r.week.profit,ready,area:r.area,enterprise:r.enterprise,held:r.receipts,fees:r.rows.filter(r=>/набережной|корпоративного/.test(r.label))}
  },w)
  console.log(report)
  if(w===2)assert.equal(report.fees[0].cash,-4200)
  if(w===3){assert.equal(report.enterprise,19500);assert.equal(report.fees[0].cash,-6100)}
  if(w===4)assert.ok(report.held.some(r=>r.amount===19500&&r.due===5))
  if(w<3){await page.waitForTimeout(600);await page.screenshot({path:'evidence/'+folder+'-district'+w+'.png'})}
 }
 await page.evaluate(()=>{show('reports')})
 await page.reload()
 assert.deepEqual(await page.evaluate(()=>[s.phase,s.receipts.some(r=>r.amount===19500&&r.due===5)]),['final',true])
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await browser.close()}
})()
