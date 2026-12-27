const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1360,height:840}})
 const url='http://127.0.0.1:8257/'
 const wait=t=>page.waitForTimeout(t)
 const shot=async n=>page.screenshot({path:'checks/'+n+'.jpg',quality:90})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()!=='log')console.log(m.text().slice(0,600))})
 await page.goto(url)
 await page.waitForSelector('#space canvas',{timeout:6000})

 await wait(340);await shot('start')
 await wait(2500);await shot('wide')
 await page.click('.cta')
 await wait(1400);await shot('cards')
 const results=await page.evaluate(async()=>{
  const {makeView}=await import('./scene.js')
  const host=document.createElement('div')
  const config=await fetch('./motion.json').then(r=>r.json())
  const v=await makeView(host,config)
  let out={}
  for(const name of ['logo',...Object.keys(config.models)]){
    const w=920,h=name==='logo'?720:920
    v.resize(w,h);v.begin()
    v.draw({name,x:w/2,y:h/2,base:w,depth:1,opacity:1,roll:0,yaw:0,focus:0,idle:0,intro:1})
    out[name]=host.firstChild.toDataURL()
  }
  return out
 })
 for(let [name,data] of Object.entries(results))fs.writeFileSync('preview/models/'+name+'.png',Buffer.from(data.split(',')[1],'base64'))
 }finally{await b.close()}
})()
