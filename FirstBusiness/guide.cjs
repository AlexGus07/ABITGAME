'use strict'
module.exports=function guide(h){
 const change=(a,b)=>{if(!h.includes(a))throw Error(a);h=h.replace(a,()=>b)}
 change('</head>',`<style>
#goal52 .firstTip{display:block;color:#ceebff;margin:5px 0;font-size:12px}
#goal52 button.endTip{background:transparent;color:#a6d7f9;border:none;min-height:24px;padding:2px;font-size:11px}
#queue52 [data-ui52=cancel]{outline:2px solid #ffcf82}
#modal .entryTip{color:#92ffe0;font-weight:750;margin:0 0 10px}
@media(max-width:850px){#goal52 .firstTip{font-size:11px;line-height:1.26}body #goal52 .firstTip~footer{margin:2px 0}body #goal52:has(.firstTip) .graphLink52{display:none!important}}
</style></head>`)
 change(" let marker='',lastStage=",` let teaching=!stored('mapLearned52'),located=false
 const tap=()=>matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
 const verb=()=>tap()?'Коснитесь':'Кликните по'
 const ground=()=>tap()?'Тап по тротуару задаёт точку без входа.':'Клик по тротуару задаёт точку без входа.'
 function firstRoute(){
  const target=routes52.q[0]
  if(target)return '<h3 role="status">В пути · '+target.label+'</h3><span class="firstTip">× у портрета отменяет очередь. ×'+routes52.speed+' меняет скорость.</span>'
  return '<h3>Найдите кофейню</h3><span class="firstTip">'+(located?verb()+(tap()?' здания или вывески':' зданию или вывеске')+' «Кофейня». Герой пойдёт ко входу.':'Это пример рядом с вами. Можно выбрать и другое дело.')+'</span><footer>'+ui52('find','Показать на карте','go52')+'</footer>'+ui52('endTip','Пропустить обучение','endTip')
 }
 let marker='',lastStage=`)
 change("if(previous===signature)return", "if(previous===signature)return;queueMicrotask(()=>guidance52.update())")
 change("if(marker!==id){",`if(teaching&&a==='pick'){
   const sig=JSON.stringify([located,routes52.q[0]?.label,routes52.speed,folded])
   if(marker!==sig){
    marker=sig;goal.classList.toggle('fold52',folded)
    goal.innerHTML='<header>'+ui52('how','Что делать дальше')+ui52('fold',folded?'+':'−')+'</header>'+(folded?'':firstRoute())
   }
   if(!routes52.q.length&&!modal.open)document.querySelector('.loc[data-node="rent_02"]')?.classList.add('hint52')
   return
  }
  if(marker!==id){`)
 change("if(a==='pick'||a==='bank')district?.reset()", "if(a==='pick'&&teaching){located=true;district?.aim('rent_02');update()}else if(a==='pick'||a==='bank')district?.reset()")
 change("case 'how':return show('routeGuide')",`case 'endTip':teaching=false;remember('mapLearned52',true);mapHint='';document.querySelectorAll('.hint52').forEach(el=>el.classList.remove('hint52'));marker='';return update()
   case 'teach':closeModal();teaching=true;folded=false;located=false;marker='';update();return find()
   case 'how':return show('routeGuide')`)
 change("  '<p>Клик по точке строит путь.",`  ui52('teach','Повторить обучение на карте','outline')+'<p>'+verb()+(tap()?' здания':' зданию')+' для действия у входа. '+ground()+' Отмена пути — крестик у портрета.`)
 change("  modal.dataset.view=id",`  modal.dataset.view=id
  if(!keep&&id==='startPlan'&&teaching){
   teaching=false;remember('mapLearned52',true)
   modal.querySelector('.dialogBody').insertAdjacentHTML('afterbegin','<p class="entryTip">Вы у входа. Сравните помещения и перейдите к регистрации. '+ground()+'</p>')
   modal.querySelector('[data-a=register]')?.classList.add('hint52')
  }`)
 change("if(a==='pick')voice52.say(3)", "if(a==='pick')voice52.say(3);else toast(ground()+' '+(tap()?'Тап по зданию':'Клик по зданию')+' ведёт ко входу.')")
 change("strip.lastChild.title=q.length?", "strip.lastChild.setAttribute('aria-label',q.length?'Отменить маршрут':'Изменить образ');strip.lastChild.title=q.length?")
 change("Проход закрыт. Выберите другую точку.","Проход закрыт. Выберите ближайший тротуар, затем здание.")
 change("Нет прохода. Выберите вход или ближайший тротуар.","Нет прохода. Выберите соседний тротуар и повторите путь к зданию.")
 return h
}
