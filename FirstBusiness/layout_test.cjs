const {open,enter}=require('./browser.cjs')
const folder=process.argv[2]||'game'
;(async()=>{
 const {browser,page,errors}=await open(folder)
 try{
 await enter(page)
 await page.evaluate(()=>{skip();district.control('finish')})
 const issues=[]
 for(const [width,height] of [[320,640],[360,740],[390,844],[412,845],[768,1024],[1024,768],[1366,768]]){
  await page.setViewportSize({width,height})
  await page.waitForTimeout(330)
  const conflicts=await page.evaluate(()=>{
   const sels=['#goal52','#queue52','#talk52','.mapMode','#streetNav','#dock','.mapButtons','.news','.gameBrand','#options','#statusBar']
   const hits=[]
   for(const [i,name] of sels.entries()){
    const el=document.querySelector(name)
    if(!el||!el.offsetWidth||getComputedStyle(el).visibility==='hidden')continue
    const a=el.getBoundingClientRect()
    if(a.left<-.5||a.right>innerWidth+.5)hits.push([name,'bounds',a.left,a.right])
    for(const n of sels.slice(i+1)){
     const second=document.querySelector(n)
     if(!second||!second.offsetWidth||getComputedStyle(second).visibility==='hidden')continue
     const b=second.getBoundingClientRect(),w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)
     if(w>2&&h>2)hits.push([name,n,w,h])
    }
   }
   return hits
  })
  if(conflicts.length)issues.push([width,conflicts])
  if([320,390,1024].includes(width))await page.screenshot({path:'evidence/'+folder+'-'+width+'.png'})
 }
 await page.evaluate(()=>{
  s={...E.start(2,'2408',true),profile52:s.profile52,fiscal:true,account:true,opened:true,phase:'plan',place:2,form:0,taxMode:0}
  s.story=E.weekStory(s);render();district.aim('rent_03');district.control('finish')
 })
 await page.waitForTimeout(500)
 const gap=await page.evaluate(()=>document.querySelector('.news').getBoundingClientRect().left-document.querySelector('#streetNav').getBoundingClientRect().right)
 if(gap<0)issues.push(['news',gap])
 console.log(JSON.stringify({issues,errors}))
 if(issues.length||errors.length)process.exitCode=1
 }finally{await browser.close()}
})()
