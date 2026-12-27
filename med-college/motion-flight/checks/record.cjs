const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1152,height:720}})
 const url='http://127.0.0.1:8279/'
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

 for(let i=0;i<432;i++){
   let t=i/24,p=Math.max(0,Math.min(4,(t-3.1)/3.45))
   await page.evaluate(({t,p})=>{
     if(t>3.1){
       scrollTo(0,Math.round(p*innerHeight))
       dispatchEvent(new Event('scroll'))
     }
     window.step(t*1000)
   },{p,t})
   await page.screenshot({path:'checks/frames/'+String(i).padStart(4,'0')+'.jpg',quality:94})
 }
 }finally{await b.close()}
})()
