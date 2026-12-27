import {programs} from './programs.js'
const $=s=>document.querySelector(s)
const cfg=await fetch('./motion.json').then(r=>r.json())
const stage=$('#stage'),track=$('#track'),hero=$('#hero'),cards=$('#programs')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const names=programs.map(p=>p.model)
const targets={},slots={},images={},levels={}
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
function reset(){pointer.x=pointer.y=0;redraw()}
window.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduce.matches)return
 pointer.x=cfg.yaw*(2*clamp(e.clientX/innerWidth)-1)
 pointer.y=cfg.pitch*(2*clamp(e.clientY/innerHeight)-1)
 redraw()
})
document.documentElement.addEventListener('pointerleave',reset)
window.addEventListener('blur',reset)
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')reset()})
for(const [i,p] of programs.entries()){
 const name=p.model
 const box=document.createElement('section')
 box.className='chapter'
 box.innerHTML=`<div class="info"><div class="code"><svg viewBox="0 0 40 40"><path d="${p.icon}"/></svg>${p.code}</div>
 <h2>${p.name}</h2><p>${p.text}</p></div>`
 cards.append(box)
 slots[name]=box
 const hit=document.createElement('button')
 hit.type='button';hit.className='object';hit.hidden=true
 hit.setAttribute('aria-label',p.alt);hit.setAttribute('aria-pressed',false)
 hit.innerHTML='<span>'+cfg.models[name].caption+'</span>'
 let start,dragged
 hit.onpointerdown=e=>{
   start=[e.clientX,e.clientY,scrollY];dragged=false
 }
 hit.onpointermove=e=>{
   if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>7)dragged=true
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
 view=null
 $('#space').replaceChildren()
 for(const name of ['logo',...names]){
   const img=new Image()
   img.alt=name==='logo'?'Знак А':''
   img.className='poster';img.hidden=true
   img.src='models/'+name+'.png'
   images[name]=img;$('#space').append(img)
 }
 intro=1;sync()
}
function draw(p){
 if(p.opacity<=0&&(!view||p.name==='logo'||p.intro!==1)){
   if(!view)images[p.name].hidden=true
   return
 }
 if(view){view.draw(p);return}
 const img=images[p.name]
 img.hidden=false
 Object.assign(img.style,{width:p.base/p.depth+'px',left:p.x+'px',top:p.y+'px',opacity:p.opacity,
 transform:'translate(-50%,-50%) rotate('+(-p.roll)+'rad)'})
}
function measure(){
 const rect=stage.getBoundingClientRect()
 const anchor=el=>{
   const r=el.getBoundingClientRect()
   return {x:r.x-rect.x+r.width/2,y:r.y-rect.y+r.height/2,size:Math.min(r.width,r.height)}
 }
 const w=rect.width,h=rect.height,run=h
 layout={w,h,run,sign:anchor($('#lockup')),heart:anchor($('#origin')),end:anchor(orbit)}
 view?.resize(w,h)
 redraw()
}
const pause=$('#pause'),replay=$('#replay')
function sync(){
 if(reduce.matches){intro=1;idle=0;reset()}
 replay.disabled=reduce.matches||!view
 pause.disabled=reduce.matches||!view
 pause.title=pause.disabled?'Статичный режим':paused?'Продолжить':'Пауза'
 pause.setAttribute('aria-label',pause.title)
 pause.querySelector('path').setAttribute('d',paused?'M7 5L18 12L7 19Z':'M8 5V19M16 5V19')
 redraw()
}
pause.onclick=()=>{prev=performance.now();paused=!paused;sync()}
function go(end){
 intro=1
 scrollTo({top:end*layout.run,behavior:reduce.matches?'instant':'smooth'})
 redraw()
}
document.querySelectorAll('[data-go]').forEach(button=>button.onclick=()=>go(+button.dataset.go))
$('#scroll').onclick=()=>go(progress>=3.55?0:Math.min(4,Math.floor(progress+.45)+1))
function play(){
 scrollTo({top:0,behavior:'instant'})
 paused=false;intro=0;prev=performance.now();idle=0
 select(null);sync()
}
replay.onclick=play
let interrupted=false
measure()
sync()
addEventListener('scroll',()=>{if(scrollY>0){intro=1;interrupted=true}redraw()},{passive:true})
addEventListener('resize',measure)
reduce.onchange=sync
new ResizeObserver(measure).observe(stage)
function frame(now){
 request=0
 if(!view&&!images.logo)return
 const dt=Math.max(0,(now-prev)/1000);prev=now
 const {w,h,run,sign,heart,end}=layout
 const reduced=reduce.matches
 progress=4*clamp(scrollY/(4*run))
 const p=(reduced||!view)?Math.round(progress):progress
 if(progress>0)intro=1
 const active=!paused&&!reduced&&view
 if(active){
   intro=clamp(intro+dt/cfg.introSeconds)
   if(p===0)idle+=dt
 }
 const move=ease(.26,.86,intro),arrive=ease(.47,.95,intro)
 const leave=1-ease(.04,.32,p),enter=ease(.45,.97,p)
 hero.inert=p>.32
 orbit.style.opacity=enter
 orbit.style.setProperty('--spin',p*35+'deg')
 hero.style.opacity=leave*arrive
 $('.copy').style.opacity=ease(.77,1,intro)
 
 $('.tag').style.visibility=chosen==='heart'?'hidden':'visible'
 $('.meter').firstChild.nodeValue='0'+(Math.round(progress)+1)+' '
 $('.meter i').style.width=12+22*progress+'%'
 $('#scroll span').textContent=p>=3.55?'Вернуться наверх':'Прокрутите вниз'
 $('#scroll svg').style.transform=p>=3.55?'rotate(180deg)':'none'
 document.querySelectorAll('nav button').forEach((el,i)=>el.setAttribute('aria-current',i===Math.min(1,Math.round(p))))
 const x=mix(w/2,sign.x,move),y=mix(h/2,sign.y,move)-p*h*.7
 const base=mix(Math.min(w*.8,h*.62),sign.size,move)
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
   const mobile=w<=800&&h>=w
   const offset=progress-i-1
   const text=slots[name].firstElementChild
   // Keep the text inside its reading area as the native sections scroll past.
   const shift=mobile ? .73:.55
   text.style.transform='translateY('+offset*h*shift+'px)'
   const top=(mobile ? .58:.1)+offset
   const bottom=1-(mobile ? .91:.9)-offset
   slots[name].style.clipPath='inset('+Math.max(0,top*100)+'% 0 '+Math.max(0,bottom*100)+'% 0)'
   slots[name].style.opacity=1-ease(.15,.50,Math.abs(offset))
   const anchor=p===0?heart:end
   const opacity=arrive*Number(i===Math.max(0,Math.round(p)-1))
   const weight=(first?1:1-ease(.32,.68,delta))*(1-.65*levels[name])
   draw({name,x:anchor.x,y:anchor.y,base:anchor.size,depth:1+(1-arrive)*1.25,roll:0,yaw:0,opacity,intro,
     lookX:aim.x*weight,lookY:aim.y*weight,focus:levels[name],idle:first?idle*(1-ease(0,.06,p)):0})
 }
 const report=view&&intro===1?view.fly(p,layout,reduced):null
 if(report&&location.search.includes('audit'))stage.dataset.flight=JSON.stringify(report)
 for(const [i,name] of names.entries()){
   const hit=targets[name],anchor=p===0?heart:end
   const info=report?.models[name]
   const {x,y,width}=info||{...anchor,width:anchor.size}
   hit.hidden=i!==Math.max(0,Math.round(p)-1)||arrive<.6||width>Math.min(w,h)*1.16||x<0||x>w||y<0||y>h
   Object.assign(hit.style,{left:x+'px',top:y+'px',width:width+'px',height:width+'px'})
 }
 if(changing||active&&(intro<1||p===0))redraw()
}
try{
 const {makeView}=await import('./scene.js')
 view=await makeView($('#space'),cfg)
 $('#space canvas').addEventListener('webglcontextlost',posters)
 if(!scrollY&&!reduce.matches&&!interrupted)intro=0
}catch(err){console.warn('Постеры',err);posters()}
prev=performance.now()
measure();sync()



