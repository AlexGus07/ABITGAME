import {programs} from './programs.js'
const $ = s=>document.querySelector(s)
let current=0, expanded=-1, scene
const cards=programs.map((p,i)=>{
 const item=document.createElement('article')
 item.innerHTML=`<button aria-controls="details-${i}" aria-expanded="false">
 <svg viewBox="0 0 40 40"><path d="${p.icon}"/></svg>
 <small>${p.code}</small><strong>${p.name}</strong><span aria-hidden="true"></span></button>
 <p hidden id="details-${i}">${p.text}</p>`
 $('#cards').append(item)
 item.firstChild.onclick=()=>select(i,i!==expanded)
 return item
})
function select(i,open){
 current=(i+cards.length)%cards.length
 expanded=open?current:-1
 cards.forEach((card,j)=>{
   card.firstChild.setAttribute('aria-expanded',j===expanded)
   card.lastChild.hidden=j!==expanded
 })
 const p=programs[current]
 $('#model img').src='models/'+p.model+'.png'
 $('#model img').alt=p.alt
 $('#count').innerHTML='0'+(current+1)+' <b>/</b> 04'
 scene?.show(p.model)
}
$('#next').onclick=()=>select(current+1,expanded>=0)
$('#prev').onclick=()=>select(current-1,expanded>=0)
const dialog=$('dialog')
document.querySelectorAll('[data-info]').forEach(button=>button.onclick=()=>{
 dialog.querySelector('h2').textContent=button.textContent
 const entry=button.dataset.info==='entry'
 dialog.querySelector('p').textContent=entry?
 'Выберите карточку, чтобы узнать, чему учат на специальности. Условия поступления уточняйте в приёмной комиссии колледжа «Новые знания».':
 'Медико-фармацевтический колледж «Новые знания» в Москве готовит специалистов среднего звена для медицинских организаций и аптек.'
 dialog.showModal()
})
$('.close').onclick=()=>dialog.close()
$('dialog .outline').onclick=()=>{dialog.close();location.hash='programs'}
import('./scene.js').then(async m=>{
 scene=await m.init($('#model'),$('#logo'),$('#pause'))
 scene.show(programs[current].model)
}).catch(()=>$('#pause').hidden=true)
