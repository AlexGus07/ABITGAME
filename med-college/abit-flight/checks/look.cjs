const {chromium}=require('playwright')
const fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{await Promise.all([1440,390].map(async w=>{
 const h=w===390?844:900,p=await b.newPage({viewport:{width:w,height:h},hasTouch:w===390})
 p.on('pageerror',err=>console.log(w,err.message))
 p.on('console',e=>{if(e.type()==='error'||e.type()==='info') console.log(w,e.text().slice(0,200))})
 await p.goto('http://127.0.0.1:8290/?audit')
 await p.waitForTimeout(3400)
 for(const i of [0,.45,1,1.52,2,4,5,8]){
  await p.evaluate(i=>scrollTo({top:i*innerHeight,behavior:'instant'}),i)
  await p.waitForTimeout(1100)
  console.log(w,i,await p.evaluate(()=>[document.body.className,document.documentElement.scrollWidth, JSON.parse(document.querySelector('#stage').dataset.flight||'{}').progress,...[...document.querySelectorAll('.info')].map(e=>[Math.round(e.getBoundingClientRect().top),e.offsetHeight,getComputedStyle(e).opacity].join('/'))].join(' ')))
  await p.screenshot({path:'checks/'+w+'-'+i+'.jpg',quality:80})
 }
 }))}finally{await b.close()}
})()
