const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1360,height:910},reducedMotion:'reduce'})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()!=='log')console.log(m.text().slice(0,200))})
 const url='http://127.0.0.1:8246/'
 const wait=ms=>page.waitForTimeout(ms)
 const shot=sel=>page.locator(sel+' canvas').evaluate(c=>c.toDataURL())
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.goto(url)
 await page.waitForSelector('#model.ready')
for(let i=0;i<6;i++){await wait(550);console.log(await page.evaluate(()=>[performance.now(),...Array.from(document.querySelectorAll('canvas'),c=>[c.width,c.height,c.toDataURL().length])]))}
 await page.screenshot({path:'checks/after.jpg'})
 }finally{await b.close()}
})()
