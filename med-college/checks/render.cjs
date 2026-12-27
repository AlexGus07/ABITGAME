const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1360,height:910},reducedMotion:'reduce'})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()!=='log')console.log(m.text().slice(0,200))})
 const url='http://127.0.0.1:8246/'
 await page.goto(url)
 await page.waitForSelector('#model.ready',{timeout:6000})
 await page.waitForTimeout(500)
 await page.screenshot({path:'checks/desktop.jpg',fullPage:true})
 await page.addStyleTag({content:'#model,#logo{position:fixed;inset:0;width:980px;height:980px}#logo{width:360px;height:140px}'})
 for(let name of ['logo','heart','scope','pressure','bottle']){
   let sel=name=='logo'?'#logo':'#model'
   if(!['logo','heart'].includes(name))await page.locator('#next').evaluate(el=>el.click())
   await page.waitForSelector(sel+'.ready')
   await page.waitForTimeout(250)
   fs.writeFileSync('site/models/'+name+'.png',Buffer.from((await page.locator(sel+' canvas').evaluate(c=>c.toDataURL())).split(',')[1],'base64'))
 }
 }finally{await b.close()}
})()
