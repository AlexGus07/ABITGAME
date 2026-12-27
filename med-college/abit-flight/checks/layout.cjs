const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:320,height:568}})
 p.on('pageerror',console.log)
 await p.goto('http://127.0.0.1:8290/?audit#scope')
 await p.waitForSelector('body.flight')
 for(const [width,height] of [[320,568],[360,740],[412,915],[768,1024],[820,740],[1024,768],[1280,720],[1366,768],[1536,864]]){
  await p.setViewportSize({width,height})
  await p.evaluate(()=>scrollTo({top:innerHeight*2,behavior:'instant'}))
  await p.waitForTimeout(300)
  console.log(width,height,await p.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect()
   return [document.documentElement.scrollWidth,rect('#scope .info').top-rect('header').bottom,rect('#scope .info').top-rect('#orbit').bottom,rect('.dock').top-rect('#scope .info').bottom,rect('#scope .btn').bottom-rect('.dock').top].map(Math.round)
  }))
 }
 await p.setViewportSize({width:390,height:844})
 await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
 await p.waitForTimeout(500)
 await p.locator('.dock a').last().focus()
 for(let n=0;n<4;n++){
  await p.keyboard.press('Tab')
  await p.waitForTimeout(950)
  console.log('focus',await p.evaluate(()=>[document.activeElement.closest('section')?.id,scrollY,document.activeElement.getBoundingClientRect().top,document.activeElement.getBoundingClientRect().bottom,document.querySelector('.dock').getBoundingClientRect().top]))
 }
 }finally{await b.close()}
})()
