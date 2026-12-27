const {open,enter}=require('./browser.cjs'), assert=require('node:assert/strict')
;(async()=>{
 for(const folder of ['preOverview','game']){
 const {browser,page,errors}=await open(folder)
 try{
 await enter(page)
 const shot=async n=>{await page.waitForTimeout(500);await page.screenshot({path:'evidence/'+folder+'-finance-'+n+'.png'})}
 await shot('start')
 await page.evaluate(()=>{skip();document.querySelector('[data-a="pick:0"]').click()})
 await shot('place')
 await page.evaluate(()=>{
 closeModal();closeSheet()
 s={...E.start(1,'2408',true),profile52:s.profile52,fiscal:true,account:true,opened:true,phase:'plan',place:1,form:0,taxMode:0}
 s.story=E.weekStory(s)
 Object.assign(d(),{price:16000,advance:50,term:1,filed:true,reserve:2})
 render();openSheet()
 })
 await shot('plan')
 const check=folder==='game'
 for(const id of ['forecast','explain52','tax','deal']){
 await page.evaluate(id=>{closeModal();show(id)},id)
 if(id==='deal'){
 const before=await page.evaluate(()=>E.simulate(s).t.cash)
 await page.locator('[data-range=price]').press('ArrowRight')
 if(check){
 const ok=await page.evaluate(before=>{
 const r=E.simulate(s),c=[...document.querySelectorAll('#preview b')].map(e=>e.textContent)
 return c.at(-2)===money(before)&&c.at(-1)===money(r.t.cash)&&c.at(-3)===money(r.week.profit)&&c.at(-5)===money(r.rows.reduce((a,x)=>a+Math.max(0,-(x.cash||0)),0))&&!!document.querySelector('#timing .later52')
 },before)
 assert.ok(ok,'comparison')
 }
 }else if(check&&id!=='tax'){
 const info=await page.evaluate(()=>{
 const r=E.simulate(s),box=modal.querySelector('.cash52')
 return [r.receipts.length,r.tax.held,!!box&&[money(r.t.cash),money(r.tax.held),money(r.t.ar),'отсрочкой','Неделя 2'].every(t=>box.textContent.includes(t))]
 })
 console.log(id,info);assert.ok(info[0]&&info[1]&&info[2])
 }
 await shot(id)
 }
 await page.evaluate(()=>{closeModal();d().ads=[60000,60000,60000,60000];render();show('forecast')})
 if(check)assert.ok(await page.evaluate(()=>E.simulate(s).shortage>0&&modal.querySelector('.warn52').textContent.includes(money(E.simulate(s).shortage))))
 await shot('shortage')
 await page.evaluate(()=>{closeModal();d().ads=[0,0,0,0];s=E.advance(s);render();show('explain52')})
 if(check)assert.ok(await page.evaluate(()=>modal.querySelector('.cash52').textContent.includes('Факт')&&modal.querySelector('.later52').textContent.includes(money(tot().ar))))
 await shot('fact')
 assert.deepEqual(errors,[]);console.log(folder,'PASS')
 }finally{await browser.close()}
 }
})()
