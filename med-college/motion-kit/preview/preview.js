import {programs} from './programs.js'
const $=s=>document.querySelector(s)
const cfg=await fetch('./motion.json').then(r=>r.json())
const stage=$('#stage'),track=$('#track'),hero=$('#hero'),cards=$('#programs')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const names=programs.map(p=>p.model)
const targets={},slots={},images={},levels={},buttons={}
let view,layout,paused=false,chosen,opened,progress=0,intro=1,idle=0,prev=0,request
const clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,v){
 const t=clamp((v-a)/(b-a))
 return t*t*(3-2*t)
}
function sample(keys,p){
 let j=keys.findIndex(k=>p<=k[0])
 if(j<0)return keys.at(-1)
 if(!j)return keys[0]
 const a=keys[j-1],b=keys[j]
 return a.map((v,i)=>mix(v,b[i],ease(a[0],b[0],p)))
}
function redraw(){
 if(!request)request=requestAnimationFrame(frame)
}
function select(name,expand=false){
 chosen=name
 opened=expand?name:null
 for(const id of names){
   targets[id].setAttribute('aria-pressed',id===name)
   buttons[id].setAttribute('aria-expanded',id===opened)
   buttons[id].nextElementSibling.hidden=id!==opened
 }
 measure()
}
for(const [i,p] of programs.entries()){
 const name=p.model
 const box=document.createElement('div')
 box.innerHTML=`<div class="dock"><div class="slot"></div></div><article><button aria-controls="details-${i}" aria-expanded="false">
 <svg viewBox="0 0 40 40"><path d="${p.icon}"/></svg>
 <small>${p.code}</small><strong>${p.name}</strong><span aria-hidden="true"></span></button>
 <p hidden id="details-${i}">${p.text}</p></article>`
 $('#cards').append(box)
 slots[name]=box.querySelector('.slot')
 buttons[name]=box.querySelector('button')
 buttons[name].onclick=()=>select(opened===name?null:name,true)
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
   img.alt=name==='logo'?'А. Новые знания':''
   img.className='poster';img.hidden=true
   img.src='models/'+name+'.png'
   images[name]=img;$('#space').append(img)
 }
 intro=1;sync()
}
function draw(p){
 if(p.opacity<=0){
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
 const w=rect.width,h=rect.height,run=Math.round(innerHeight*cfg.scrollScreens)
 track.style.height=h+run+'px'
 const sign=anchor($('#lockup'))
 sign.size=$('#lockup').offsetWidth
 layout={w,h,run,sign,heart:anchor($('#origin')),ends:Object.fromEntries(names.map(id=>[id,anchor(slots[id])]))}
 view?.resize(w,h)
 redraw()
}
const pause=$('#pause'),replay=$('#replay')
function sync(){
 if(reduce.matches){intro=1;idle=0}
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
 scrollTo({top:end?layout.run:0,behavior:reduce.matches?'instant':'smooth'})
 redraw()
}
document.querySelectorAll('[data-go]').forEach(button=>button.onclick=()=>go(+button.dataset.go))
$('#scroll').onclick=()=>go(progress<.5)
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
 const {w,h,run,sign,heart,ends}=layout
 const reduced=reduce.matches
 progress=clamp(scrollY/run)
 const p=reduced?Math.round(progress):progress
 if(progress>0)intro=1
 const active=!paused&&!reduced&&view
 if(active){
   intro=clamp(intro+dt/cfg.introSeconds)
   if(p===0)idle+=dt
 }
 const move=ease(.26,.86,intro),arrive=ease(.47,.95,intro)
 const leave=1-ease(.04,.32,p),enter=ease(.6,.9,p)
 hero.inert=p>.32
 cards.inert=p<.76
 hero.style.opacity=leave*arrive
 $('.copy').style.opacity=ease(.77,1,intro)
 cards.style.opacity=enter
 $('.tag').style.visibility=chosen==='heart'?'hidden':'visible'
 $('.meter i').style.width=12+88*progress+'%'
 $('#scroll span').textContent=p>.5?'Вернуться наверх':'Прокрутите вниз'
 $('#scroll svg').style.transform=p>.5?'rotate(180deg)':'none'
 document.querySelectorAll('nav button').forEach((el,i)=>el.setAttribute('aria-current',i===Math.round(p)))
 const x=mix(w/2,sign.x,move),y=mix(h/2,sign.y,move)-p*h*.7
 const base=mix(Math.min(w*.8,h*.82),sign.size,move)
 for(const [key,val] of Object.entries({gx:x+'px',gy:y+'px',glow:base*2.35+'px',shine:leave}))stage.style.setProperty('--'+key,val)
 view?.begin()
 draw({name:'logo',x,y,base,depth:1,roll:0,yaw:0,opacity:leave,intro})
 let changing=false
 for(const name of names){
   const end=ends[name],isHeart=name==='heart',target=chosen===name?1:0
   const diff=target-levels[name]
   levels[name]+=reduced||paused?diff:Math.sign(diff)*Math.min(Math.abs(diff),Math.min(dt,.08)/.88)
   if(levels[name]!==target)changing=true
   const [,mx,my,dx,dy,z,roll,yaw,alpha]=sample(cfg.models[name].keys,p)
   const size=isHeart?mix(heart.size,end.size,ease(.28,.92,p)):end.size
   const depth=z+(isHeart?(1-arrive)*1.25:0)
   const x=mix(heart.x,end.x,mx)+dx*w,y=mix(heart.y,end.y,my)+dy*h
   const opacity=alpha*arrive
   const hit=targets[name],width=size/depth
   hit.hidden=opacity<.45
   Object.assign(hit.style,{left:x+'px',top:y+'px',width:width+'px',height:width+'px'})
   draw({name,x,y,base:size,depth,roll,yaw,opacity,focus:levels[name],idle:isHeart?idle*(1-ease(0,.06,p)):0})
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
