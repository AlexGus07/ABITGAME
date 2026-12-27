const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({hasTouch:true,viewport:{width:1360,height:840}})
 const url='http://127.0.0.1:8279/?audit'
 const wait=t=>page.waitForTimeout(t)
 const shot=async n=>page.screenshot({path:'checks/'+n+'.jpg',quality:90})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()!=='log')console.log(m.text().slice(0,600))})
 await page.goto(url)
 await page.waitForSelector('#space canvas',{timeout:6000})

 await wait(400);await shot('intro');await wait(2400);await shot('hero')
 const read=()=>page.locator('#stage').evaluate(e=>JSON.parse(e.dataset.flight))
 const log=[await read()]
 const hits=page.locator('.object')
 const wheel=async n=>{await page.mouse.wheel(0,n);await wait(450)}
 const pixels=()=>page.locator('#space canvas').evaluate(c=>c.toDataURL())
 for(let i=0;i<4;i++){
   for(let j=1;j<=4;j++){await wheel(210);log.push(await read());await shot('step'+(i*4+j))}
   assert.equal(log.at(-1).progress,i+1)
   const obj=hits.nth(i)
   assert(await obj.isVisible(),'model '+i)
   await page.mouse.move(60,300);await wait(600);const left=await pixels()
   await page.mouse.move(1300,300);await wait(620);const right=await pixels()
   assert(left!==right,'horizontal '+i)
   await page.mouse.move(1300,730);await wait(600);assert(right!==await pixels(),'vertical '+i)
   assert.equal(await obj.getAttribute('aria-pressed'),'false')
   await shot('section'+i);await obj.click();await wait(1050);assert.deepEqual((await read()).camera,log.at(-1).camera)
   assert(await obj.locator('span').isVisible());await shot('click'+i)
   await obj.click();assert.equal(await obj.getAttribute('aria-pressed'),'false')
   console.log(i,await page.evaluate(()=>scrollY),'wheel xy click OK')
 }
 for(let i=2;i>=-1;i--){for(let j=0;j<4;j++){await wheel(-210);let a=await read();assert.deepEqual(a,log[(i+2)*4-j-1])}assert(await hits.nth(Math.max(i,0)).isVisible())}
 assert.equal(await page.evaluate(()=>scrollY),0)
 console.log('reverse wheel OK')
 for(let row of log)for(let k in row.models)assert.deepEqual(row.models[k].position,log[0].models[k].position)
 assert.equal(new Set(log.map(r=>r.camera.join())).size,17)
 fs.writeFileSync('checks/flight.json',JSON.stringify(log,null,2))
 await page.setViewportSize({width:390,height:844});await wait(430);await shot('phone')
 for(let i=0;i<4;i++){
   await wheel(844)
   const obj=hits.nth(i)
   await obj.tap({timeout:3000});await wait(980);assert(await obj.locator('span').isVisible());await shot('tap'+i)
   await obj.tap();assert.equal(await obj.getAttribute('aria-pressed'),'false')
 }
 console.log('4 taps OK')
 await page.emulateMedia({reducedMotion:'reduce'});await wait(250)
 const fixed=await pixels();await page.mouse.move(60,100);await wait(350);assert(fixed===await pixels())
 await page.addInitScript(()=>HTMLCanvasElement.prototype.getContext=()=>null)
 await page.goto(url);await page.waitForSelector('img[src*="logo"]',{timeout:3000})
 await shot('poster');console.log('reduced and fallback OK')
 }finally{await b.close()}
})()
