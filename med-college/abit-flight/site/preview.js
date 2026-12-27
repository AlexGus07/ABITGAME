import {programs} from './programs.js'
const $=s=>document.querySelector(s)
const cfg=await fetch('./motion.json').then(r=>r.json())
const stage=$('#stage'),hero=$('#hero'),cards=$('#programs')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const names=programs.map(p=>p.model)
const targets={},levels={}
let view,layout,paused=false,chosen,progress=0,intro=1,idle=0,prev=0,request
const clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,v){
 const t=clamp((v-a)/(b-a))
 return t*t*(3-2*t)
}
function redraw(){
 if(!request)request=requestAnimationFrame(frame)
}
function select(name){
 chosen=name
 for(const id of names)targets[id].setAttribute('aria-pressed',id===name)
 redraw()
}
const orbit=$('.rings').cloneNode(true)
orbit.id='orbit';stage.prepend(orbit)
const pointer={x:0,y:0}
const drag={}
function reset(){pointer.x=pointer.y=0;redraw()}
window.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduce.matches||!view||progress>4.65)return
 pointer.x=cfg.yaw*(2*clamp(e.clientX/innerWidth)-1)
 pointer.y=cfg.pitch*(2*clamp(e.clientY/innerHeight)-1)
 redraw()
})
document.documentElement.addEventListener('pointerleave',reset)
window.addEventListener('blur',reset)
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')reset()})
for(const p of programs){
 const name=p.model
 const hit=document.createElement('button')
 hit.type='button';hit.className='object';hit.hidden=true
 hit.setAttribute('aria-label',p.alt);hit.setAttribute('aria-pressed',false)
 hit.innerHTML='<span>'+cfg.models[name].caption+'</span>'
 drag[name]=0
 hit.setAttribute('aria-description','Нажмите для анимации. Поверните модель горизонтальным движением или стрелками влево и вправо.')
 hit.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   drag[name]+=e.key==='ArrowRight'?.35:-.35
   redraw()
 })
 let start,dragged
 hit.onpointerdown=e=>{
   start=[e.clientX,e.clientY,scrollY,drag[name]];dragged=false;hit.setPointerCapture(e.pointerId)
 }
 hit.onpointermove=e=>{
   if(!start||!hit.hasPointerCapture(e.pointerId))return
   const dx=e.clientX-start[0],dy=e.clientY-start[1]
   if(Math.hypot(dx,dy)>7)dragged=true
   if(dragged&&Math.abs(dx)>Math.abs(dy)){
    drag[name]=start[3]+dx*.012
    redraw()
   }
 }
 hit.onpointercancel=()=>{dragged=true;start=null}
 hit.onclick=e=>{
   if(e.detail&&(!start||dragged||Math.hypot(e.clientX-start[0],e.clientY-start[1])>9||Math.abs(scrollY-start[2])>3))return
   start=null
   select(name===chosen?null:name)
 }
 targets[name]=hit;levels[name]=0
 $('#targets').append(hit)
}
addEventListener('keydown',e=>{if(e.key==='Escape')select(null)})
function posters(){
 document.body.classList.remove('flight','intro')
 view=null
 $('#space').replaceChildren()
 $('#targets').replaceChildren()
 orbit.remove()
 hero.style.opacity=''
 $('#display').style.opacity=''
 hero.inert=false
 for(const el of cards.children){el.removeAttribute('style');el.classList.remove('at-edge');el.firstElementChild.style.transform=''}
}
function draw(p){
 if(p.opacity<=0&&p.intro!==1)return
 if(p.name==='logo'&&p.intro===1)return
 view.draw(p)
}
function measure(){
 const rect=stage.getBoundingClientRect()
 const anchor=el=>{
   const r=el.getBoundingClientRect()
   return {x:r.x-rect.x+r.width/2,y:r.y-rect.y+r.height/2,size:Math.min(r.width,r.height)}
 }
 const w=rect.width,h=rect.height,run=h
 layout={w,h,run,sign:anchor($('#lockup')),heart:anchor($('#origin')),end:anchor(orbit)}
 // Read geometry on resize only. Keep the viewport clear above the dock.
 layout.bottom=$('.dock').getBoundingClientRect().top-rect.top
 layout.top=$('header').offsetHeight
 layout.panels=Array.from(cards.children,section=>{
   const panel=section.querySelector('.info')
   return {panel,section,top:panel.offsetTop,height:panel.offsetHeight}
 })
 view?.resize(w,h)
 redraw()
}
const pause=$('#pause')
function sync(){
 if(reduce.matches){intro=1;idle=0;reset()}
 document.documentElement.classList.toggle('motion-paused',paused)
 pause.disabled=reduce.matches||!view
 pause.title=pause.disabled?'Статичный режим':paused?'Продолжить':'Пауза'
 pause.setAttribute('aria-label',pause.title)
 pause.querySelector('path').setAttribute('d',paused?'M7 5L18 12L7 19Z':'M8 5V19M16 5V19')
 redraw()
}
pause.onclick=()=>{intro=1;prev=performance.now();paused=!paused;sync()}
function go(end){
 intro=1
 scrollTo({top:end*layout.run,behavior:reduce.matches?'instant':'smooth'})
 redraw()
}
const shortcuts=[...document.querySelectorAll('.dock a')]
for(const link of [...shortcuts,$('.copy .btn'),$('nav a[href="./#specialties"]'),...document.querySelectorAll('#spec-list a')]){
 link.addEventListener('click',e=>{
   if(!view||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   history.pushState(null,'',link.hash)
   const step=Number(link.dataset.step||shortcuts.find(a=>a.hash===link.hash)?.dataset.step||1)
   go(step)
   if(e.detail===0){
    const focus=()=>{if(Math.abs(scrollY-step*layout.run)<3)cards.children[step-1].querySelector('a').focus({preventScroll:true})}
    addEventListener('scrollend',()=>requestAnimationFrame(focus),{once:true})
    if(Math.abs(scrollY-step*layout.run)<3)focus()
   }
 })
}
let interrupted=false,flightPosition
document.fonts.ready.then(measure)
measure()
sync()
addEventListener('scroll',()=>{if(scrollY>0){intro=1;interrupted=true}redraw()},{passive:true})
addEventListener('resize',measure)
reduce.onchange=()=>{
 // Changing the system setting must not replay the intro or lose the scroll position.
 if(reduce.matches&&view){posters();sync()}
}
const resize=new ResizeObserver(measure)
resize.observe(stage)
for(const card of cards.children)resize.observe(card.firstElementChild)
// The cards keep their document order and their anchors. A short plateau around
// each camera stop gives the text time to settle. Never scrub its opacity.
function placePanels(p){
 const {panels,h,top,bottom,end,w}=layout
 const portrait=w<=800&&h>=w
 for(const [i,{panel,section,height,top:rest}] of panels.entries()){
   const d=p-i-1
   const distance=Math.abs(d)
   if(distance>=1){
     if(panel.style.transform)panel.style.transform=''
     if(section.style.clipPath){section.removeAttribute('style');section.classList.remove('at-edge')}
     continue
   }
   // The reading window is shorter on phones: keep the upper area for the model.
   const ceiling=portrait?Math.min(rest-6,end.y+end.size*.45):Math.min(rest-6,top-5)
   const floor=Math.max(rest+height+6,bottom-2)
   const extent=Math.max(height+24,floor-ceiling)
   const travel=extent*ease(.15,.85,distance)
   const shift=d*h-Math.sign(d)*travel
   panel.style.transform='translateY('+shift+'px)'
   const cutTop=ceiling+d*h,cutBottom=floor+d*h
   section.style.clipPath='inset('+cutTop+'px 0 '+(h-cutBottom)+'px 0)'
   section.classList.toggle('at-edge',distance>.15)
   section.style.setProperty('--window-start',cutTop-rest-shift+'px')
   section.style.setProperty('--window-end',cutBottom-rest-shift+'px')
 }
}
function frame(now){
 request=0
 if(!view)return
 const dt=Math.max(0,(now-prev)/1000);prev=now
 const {w,h,run,sign,heart,end}=layout
 const reduced=reduce.matches
 progress=Math.max(0,scrollY/run)
 const p=Math.min(4,progress)
 if(progress>0)intro=1
 const active=!paused&&!reduced&&view
 if(active){
   intro=clamp(intro+dt/cfg.introSeconds)
   if(p===0)idle+=dt
 }
 const move=ease(.26,.86,intro),arrive=ease(.57,.95,intro)
 const leave=1-ease(.12,.39,p),enter=ease(.45,.97,p)
 hero.inert=p>.38
 orbit.style.opacity=enter*(1-ease(4,4.36,progress))
 orbit.style.setProperty('--spin',p*35+'deg')
 hero.style.opacity=leave
 $('#display').style.opacity=arrive
 document.body.classList.toggle('intro',intro<1)
 shortcuts.forEach((a,i)=>i+1===Math.round(p)?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
 placePanels(p)
 const mobile=w<=800&&h>=w
 const x=mix(mobile?w/2:w*.70,sign.x,ease(.32,1,move))
 const y=mix(mobile?heart.y:h*.48,sign.y,ease(0,.74,move))-p*h*.7
 const base=mix(Math.min(w*.65,h*(mobile?.31:.57)),sign.size,ease(0,.83,move))
 for(const [key,val] of Object.entries({gx:x+'px',gy:y+'px',glow:base*2.35+'px',shine:leave}))stage.style.setProperty('--'+key,val)
 view?.begin()
 draw({name:'logo',x,y,base,depth:1,roll:0,yaw:0,opacity:leave,intro})
 let changing=false
 const smooth=reduced?1:1-Math.exp(-Math.min(dt,.05)*cfg.follow)
 const aim=layout.aim??={x:0,y:0}
 aim.x=mix(aim.x,pointer.x,smooth)
 aim.y=mix(aim.y,pointer.y,smooth)
 if(Math.abs(aim.x-pointer.x)+Math.abs(aim.y-pointer.y)>.0001)changing=true
 for(const [i,name] of names.entries()){
   const d=p-i-1,delta=Math.abs(d)
   const first=i===0&&d<=0
   const diff=(chosen===name?1:0)-levels[name]
   levels[name]+=reduced||paused?diff:Math.sign(diff)*Math.min(Math.abs(diff),Math.min(dt,.08)/.88)
   if(Math.abs(diff)>.001)changing=true
   const anchor=p===0?heart:end
   const opacity=arrive*Number(i===Math.max(0,Math.round(p)-1))
   const weight=(first?1:1-ease(.32,.68,delta))*(1-.65*levels[name])
   draw({name,x:anchor.x,y:anchor.y,base:anchor.size,depth:1+(1-arrive)*1.25,roll:0,yaw:0,opacity,intro,
     lookX:aim.x*weight+drag[name],lookY:aim.y*weight,focus:levels[name],idle:first?idle*(1-ease(0,.06,p)):0})
 }
 // Smooth discrete wheel steps on the camera only. Anchor jumps still land
 // immediately, and nothing ever changes the native scroll position here.
 const gap=progress-(flightPosition??progress)
 const moving=!paused&&!reduced&&Math.abs(gap)>.001&&Math.abs(gap)<1
 flightPosition=moving?progress-gap*Math.exp(-Math.min(dt,.055)*19):progress
 const report=intro===1?view.fly(flightPosition,layout,reduced):null
 if(location.search.includes('audit'))stage.dataset.flight=JSON.stringify({intro,aim,levels,...report})
 for(const [i,name] of names.entries()){
   const hit=targets[name],anchor=p===0?heart:end
   const info=report?.models[name]
   const {x,y,width}=info||{...anchor,width:anchor.size}
   hit.hidden=progress>4.18||i!==Math.max(0,Math.round(p)-1)||arrive<.6||width>Math.min(w,h)*1.16||x<0||x>w||y<0||y>h
   Object.assign(hit.style,{left:x+'px',top:y+Math.max(0,progress-4)*h+'px',width:width+'px',height:width+'px'})
 }
 if(moving||scrollY<run*4.99&&(changing||active&&(intro<1||p===0)))redraw()
}
try{
 if(reduce.matches||!window.WebGL2RenderingContext)throw new Error('Статичная версия')
 const {makeView}=await import('./scene.js')
 view=await makeView($('#space'),cfg)
 document.body.classList.add('flight')
 if(reduce.matches)throw new Error('Reduced motion')
 const hashTarget=location.hash&&document.getElementById(location.hash.slice(1))
 if(hashTarget){
   const step=Array.from(cards.children).indexOf(hashTarget)+1
   if(step)scrollTo({top:step*stage.offsetHeight,behavior:'instant'})
   else hashTarget.scrollIntoView({behavior:'instant'})
 }
 $('#space canvas').addEventListener('webglcontextlost',()=>{posters();sync()})
 if(!location.hash&&!scrollY&&!reduce.matches&&!interrupted)intro=0
}catch(err){console.info('Лёгкая версия',err);posters()}
document.documentElement.classList.remove('warming')
prev=performance.now()
measure();sync()



