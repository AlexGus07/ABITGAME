const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1152,height:720}})
 const url='http://127.0.0.1:8257/'
 const wait=t=>page.waitForTimeout(t)
 const shot=async n=>page.screenshot({path:'checks/'+n+'.jpg',quality:90})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()!=='log')console.log(m.text().slice(0,600))})
 await page.addInitScript(()=>{
   let time=0,id=0,queue=[]
   window.requestAnimationFrame=fn=>{queue.push(fn);return ++id}
   Object.defineProperty(performance,'now',{value:()=>time})
   window.step=t=>{time=t;let list=queue;queue=[];list.forEach(cb=>cb(time))}
 })
 await page.goto(url)
 await page.waitForSelector('#space canvas',{timeout:6000,state:'attached'})

 const smooth=t=>t*t*(3-2*t)
 for(let i=0;i<384;i++){
   let t=i/24
   const p=t<3.6?0:t<6?smooth((t-3.6)/2.4):t<12.5?1:t<15?1-smooth((t-12.5)/2.5):0
   await page.evaluate(async({t,p})=>{
     if(t>=3.6&&t<=15){
       scrollTo(0,Math.round(p*innerHeight*1.16))
       dispatchEvent(new Event('scroll'))
     }
     window.step(t*1000)
   },{p,t})
   const j=[152,187,222,257].indexOf(i)
   if(j!==-1){
     let r=await page.locator('.object').nth(j).boundingBox()
     await page.mouse.click(r.x+r.width*.5,r.y+r.height*.5)
   }
   if(i===290)await page.keyboard.press('Escape')
   await page.screenshot({path:'checks/frames/'+String(i).padStart(4,'0')+'.jpg',quality:94})
 }
 }finally{await b.close()}
})()
