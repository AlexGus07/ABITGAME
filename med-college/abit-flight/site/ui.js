// Shared by the multi-page and standalone editions.
const still=matchMedia('(prefers-reduced-motion: reduce)')
const stories=document.querySelectorAll('[data-story]')
function pickStory(button){
 for(const item of stories){
  const on=item===button
  item.setAttribute('aria-pressed',String(on))
  document.getElementById(item.dataset.story).hidden=!on
 }
}
if(stories.length){
 pickStory(stories[0])
 stories.forEach(button=>button.onclick=()=>pickStory(button))
}
for(const btn of document.querySelectorAll('.map-load')){
 btn.onclick=()=>{
  const map=btn.closest('.map')
  const frame=document.createElement('iframe')
  frame.title='Яндекс Карта · АБИТ-РосНОУ, Савёлкинский проезд, 4'
  frame.referrerPolicy='no-referrer'
  frame.allowFullscreen=true
  frame.src=map.dataset.map
  map.replaceChildren(frame)
  frame.focus({preventScroll:true})
 }
}
for(const el of document.querySelectorAll('.glass')){
 el.addEventListener('pointermove',ev=>{
  if(still.matches||ev.pointerType!=='mouse')return
  const box=el.getBoundingClientRect()
  el.style.setProperty('--light-x',ev.clientX-box.x+'px')
  el.style.setProperty('--light-y',ev.clientY-box.y+'px')
 })
}
function activeNav(){
 const mark=document.querySelector('header').offsetHeight+80
 const seen=id=>document.getElementById(id)?.getBoundingClientRect().top<=mark
 if(document.body.classList.contains('documents'))return 4
 if(document.body.classList.contains('admission'))return 2
 if(seen('contacts')||seen('location')||scrollY+innerHeight>=document.body.scrollHeight-4)return 5
 if(seen('practice'))return 3
 if(seen('about'))return 0
 return seen('specialties')?1:-1
}
const toggle=document.querySelector('.special-menu button')
const list=document.querySelector('#spec-list')
function expand(open){
 list.hidden=!open
 toggle.setAttribute('aria-expanded',String(open))
}
toggle.onclick=()=>expand(list.hidden)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!list.hidden){
  e.preventDefault()
  expand(false)
  toggle.focus()
 }
})
document.addEventListener('click',e=>{if(!toggle.contains(e.target))expand(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('.special-menu'))expand(false)})
for(const filters of document.querySelectorAll('.filters')){
 const section=filters.closest('section')
 for(const button of filters.querySelectorAll('button')){
  button.onclick=()=>{
   const value=button.dataset.filter
   for(const opt of filters.children)opt.setAttribute('aria-pressed',String(opt===button))
   for(const doc of section.querySelectorAll('.document'))doc.hidden=value!=='all'&&doc.dataset.category!==value
   for(const group of section.querySelectorAll('.org-group'))group.hidden=!group.querySelector('.document:not([hidden])')
  }
 }
}

const menu=document.querySelector('#menu'),nav=document.querySelector('nav')
function show(open){
 if(!open)expand(false)
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.querySelector('path').setAttribute('d',open?'M4 4L20 20M4 20L20 4':'M3 7H21M3 16H21')
}
menu.onclick=()=>{show(!nav.classList.contains('open'));if(nav.classList.contains('open'))nav.firstElementChild.focus()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&list.hidden&&!e.defaultPrevented&&nav.classList.contains('open')){show(false);menu.focus()}})
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!toggle.contains(e.target))show(false)})
document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))show(false)})
if(document.body.classList.contains('index')){
 const track=document.querySelector('#track'), practice=document.querySelector('#practice'), contacts=document.querySelector('#contacts')
 function update(){
  const y=document.querySelector('header').offsetHeight/2
  const paper=track.getBoundingClientRect().bottom<=y
  document.body.classList.toggle('paper',paper)
  const current=activeNav()
  Array.from(nav.children).forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
 }
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update()
}
const choices=[...document.querySelectorAll('[data-choice]')]
if(choices.length){
 function activate(){
  const model=new URLSearchParams(location.search).get('program')
  const active=choices.find(a=>a.dataset.choice===model)??choices[0]
  choices.forEach(a=>a===active?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
  document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==active.dataset.choice)
 }
 choices.forEach(a=>a.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  history.pushState(null,'',a.href)
  activate()
 })
 addEventListener('popstate',activate);activate()
}

// Each row is observed separately. Even multi-screen lists start at their top edge.
// Scroll and the camera never write the opacity of a revealed element.
function installCascade(){
 if(still.matches||!('IntersectionObserver' in window))return
 const items=new Map()
 function cue(el,delay=0,lift=14){
  if(el)items.set(el,{delay,lift})
 }
 function series(parent,selector,start=80,interval=86){
  parent.querySelectorAll(selector).forEach((el,i)=>cue(el,start+Math.min(i,4)*interval))
 }
 for(const panel of document.querySelectorAll('.info,section.reveal')){
  cue(panel,0,24)
  if(panel.matches('.info')){
   cue(panel.querySelector('h2'),50)
   cue(panel.querySelector('p'),135)
   series(panel,'.term span',215,75)
   cue(panel.querySelector('.btn'),360)
  }else if(panel.matches('.step')){
   cue(panel.querySelector('h2'),45)
   series(panel,':scope > details,:scope > p,:scope > .actions,:scope > .btn',115)
   series(panel,'.choices a',125)
   series(panel,'.filters button',50,70)
   for(const node of panel.querySelectorAll('article,.org-group,.org'))cue(node,75)
   // Cap the wait on long lists, including when a filter changes.
   panel.querySelectorAll('.document').forEach(el=>cue(el,65,18))
  }else if(panel.id==='practice'){
   cue(panel.querySelector('.segments'),75)
   for(const story of panel.querySelectorAll('.story')){
    cue(story.querySelector('h2'),55)
    cue(story.querySelector('figure'),140,20)
    series(story,'p,.source',185)
   }
  }else if(panel.id==='contacts'){
   cue(panel.querySelector('h2'),50)
   series(panel,'.split > div:first-child > a',125)
   cue(panel.querySelector('.addresses'),230,18)
  }else if(panel.id==='location'){
   cue(panel.querySelector('h2'),50)
   series(panel,':scope > div:first-child > p,.lines,.actions',110)
   cue(panel.querySelector('.map'),315,20)
   cue(panel.querySelector('.source'),360)
  }else{
   cue(panel.querySelector('h2'),45)
   series(panel,'p,.actions,:scope > div > .source,.path-list a',120,95)
  }
 }
 series(document,'.inner > h1,.inner > .lead,.inner > .choices a',0)
 const root=document.documentElement
 function show(el,animate){
  const cue=items.get(el)
  if(!cue)return
  observer.unobserve(el)
  items.delete(el)
  if(!animate||still.matches||root.classList.contains('motion-paused')){
   el.removeAttribute('data-enter')
   return
  }
  el.style.setProperty('--wait',cue.delay+'ms')
  el.style.setProperty('--rise',cue.lift+'px')
  el.dataset.enter='once'
 }
 const observer=new IntersectionObserver(entries=>{
  let row=0
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   const el=entry.target
   // The map can be taller than the text column. Start the address first
   // even if the top edge of the map crosses the viewport ahead of it.
   if(el.matches('.map')){
    const location=el.closest('#location')
    for(const text of location.querySelectorAll(':scope > div:first-child > :is(h2,p)'))show(text,true)
   }
   if(el.matches('.document')&&items.has(el))items.get(el).delay+=Math.min(3,row++)*80
   show(el,entry.boundingClientRect.bottom>0)
  }
 },{threshold:0})
 for(const element of items.keys()){
  element.dataset.enter='waiting'
  observer.observe(element)
 }
 // Removing the animation also prevents a later filter change from replaying it.
 function settle(event){
  const el=event.target
  if(event.animationName!=='glass-in'||el.dataset.enter!=='once')return
  el.dataset.enter='done'
  el.style.removeProperty('--wait')
  el.style.removeProperty('--rise')
 }
 document.addEventListener('animationend',settle)
 document.addEventListener('animationcancel',settle)
 // Keyboard or in-page navigation should never land on invisible text.
 document.addEventListener('focusin',event=>{
  for(let el=event.target;el;el=el.parentElement){
   if(el.hasAttribute('data-enter')){
    show(el,false)
    el.removeAttribute('data-enter')
   }
  }
 })
 still.addEventListener('change',()=>{
  if(still.matches){
   observer.disconnect()
   items.clear()
   for(const el of document.querySelectorAll('[data-enter]'))el.removeAttribute('data-enter')
  }
 })
}
installCascade()
