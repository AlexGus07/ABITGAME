const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
 try{for(const mobile of [false,true]){
 const p=await b.newPage({offline:true,viewport:mobile?{width:390,height:844}:{width:1366,height:768},hasTouch:mobile,isMobile:mobile})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 const use=sel=>p.locator(sel).first()[mobile?'tap':'click']({timeout:5000})
 const shot=n=>p.screenshot({path:'city52/'+(mobile?'phone':'desk')+'-'+n+'.png'})
 await p.addInitScript(()=>{localStorage.setItem('firstbiz.notice.01','yes');localStorage.setItem('firstbiz.opened.v5','yes');localStorage.setItem('artem.audio','false')})
 await p.goto(pathToFileURL(path.resolve('city52/game/First-Business-5.2-Qwen.html')).href)
 await use('[data-ui52=saveProfile]');await p.waitForTimeout(1850)
 await use('[data-ui52=endTip]');await use('#goal52 [data-ui52=how]');await use('[data-ui52=teach]')
 await p.waitForTimeout(1050);await shot('hint')
 assert.match(await p.locator('#goal52').innerText(),mobile?/Коснитесь/:/Кликните/)
 await use('.loc[data-node=rent_02]')
 await p.locator('#modal[data-view=startPlan]').waitFor({timeout:5000})
 await p.waitForTimeout(450);await shot('door')
 assert.ok(await p.evaluate(()=>s.phase==='place'&&s.spot52.every((v,i)=>v===paths.pos(paths.coords.get('rent_02'))[i])))
 await use('#modal [data-a=close]')
 await use('#queue52 .self52')
 await p.waitForTimeout(900)
 const xy=await p.evaluate(async()=>{
  return new Promise(resolve=>{
   const base=routes52.project
   routes52.project=fn=>{
    base(fn);routes52.project=base
    const points=[]
    for(let x=-5;x<6;x+=.2)for(let z=8.5;z<10;z+=.2){
     const [a,b]=fn(x,0,z)
     if(!paths.valid(x,z,.19)||a<20||a>innerWidth-20||b<180||b>innerHeight-115||document.elementFromPoint(a,b)?.tagName!=='CANVAS')continue
     points.push([a,b,x,z])
    }
    resolve(points.sort((a,b)=>Math.abs(b[2])-Math.abs(a[2]))[0])
   };city3D.redraw()
  })
 })
 assert.ok(xy)
 const go=()=>mobile?p.touchscreen.tap(xy[0],xy[1]):p.mouse.click(xy[0],xy[1])
 await use('#queue52 .pace52');await use('#queue52 .pace52')
 await go()
 await p.locator('#queue52 [data-ui52=cancel]').waitFor({timeout:2000})
 await shot('path')
 await use('#queue52 [data-ui52=cancel]')
 assert.equal(await p.evaluate(()=>routes52.q.length),0)
 await use("#queue52 .self52");await p.waitForTimeout(1000)
 await go()
 console.log(xy,await p.evaluate(()=>[street.me, routes52.q[0]?.x,routes52.q[0]?.z]))
 await p.waitForFunction(()=>routes52.q.length===0&&!modal.open)
 console.log(await p.evaluate(()=>[street.me,s.spot52]))
 assert.ok(await p.evaluate(([a,b,x,z])=>Math.hypot(street.me.x-x,street.me.z-z)<.55,xy))
 console.log('pavement, cancel, arrival',xy)
 assert.deepEqual(errors,[]);console.log(mobile?'touch':'mouse','PASS skip, reopen, target, door, action')
 await p.close()
 }}finally{await b.close()}
})()

