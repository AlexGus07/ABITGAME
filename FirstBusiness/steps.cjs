/** Contextual guidance on the existing task sheet. */
module.exports=h=>{
 const put=(a,b)=>{if(!h.includes(a))throw Error(a);h=h.replace(a,()=>b)}
 put(' function summary(){\n  const [a,t,why,steps,example,out]=current()',` function weekCoach(){
  const required=tasks(),left=required.filter(t=>t.pending)
  const growth=['Сравните тендер с обычными продажами.',s.id<2?'Проверьте, окупится ли оборудование.':'Попробуйте привлечь клиентов рекламой.',s.id<2&&neighborhoods(s).shore?'Оцените аренду на набережной.':'Сравните мощность с помощником и без него.','Проверьте, даст ли акция больше прибыли.'][s.week-1]
  return '<div class="weekBrief"><b>Неделя '+s.week+' из 4 · готово '+(required.length-left.length)+' из '+required.length+'</b><progress max="'+required.length+'" value="'+(required.length-left.length)+'"></progress>'+
   (left.length?'До закрытия осталось · '+left.map(t=>t.name).join(' → '):'Все обязательные решения приняты.')+'<small>Для роста · необязательно. '+growth+'</small></div>'
 }
 function summary(){
  const [a,t,why,steps,example,out]=current()`)
 put("return '<details class=\"instructions52\"><summary>'","return '<aside class=\"now52\"><b>'+t+'</b> '+steps+' '+why+' '+out+'</aside><details class=\"instructions52\"><summary>'")
 put('<aside class="now52">','<section class="now52">')
 put('</aside><details class="instructions52">','</section><details class="instructions52">')
 put("panel.insertAdjacentHTML('afterbegin',summary())",`panel.insertAdjacentHTML('afterbegin',(s.phase==='plan'?weekCoach():'')+summary())
  if(done()){
   const r=s.results.at(-1),effects=(r.effects||[]).slice().sort((a,b)=>Math.abs(b.diff)-Math.abs(a.diff)).slice(0,2)
   if(effects.length)panel.insertAdjacentHTML('afterbegin','<section class="now52"><b>Итог недели '+s.week+' · прибыль '+signed(r.week.profit)+'</b><br>Влияние решений на прибыль по модели'+effects.map(e=>line(e.name+' вместо «'+e.alt+'»',signed(e.diff))).join('')+'<small>Каждое сравнение отдельно. Суммы не складываются.</small></section>')
  }`)
 put('Сравните поток, выберите точку и нажмите «К регистрации».','Больше прохожих — больше возможных заказов. Аренда списывается еженедельно, залог связывает деньги один раз.')
 put("Выберите форму, режим, код '+b().code+' и приложите заявление.","Обязательны форма, налоговый режим, код '+b().code+' и заявление. МФЦ откроет доступ к банку.")
 put('Сравните предложения. Кредит можно не брать. Откройте учебный счёт.','Счёт обязателен для договора. Можно выбрать «Без кредита». Заём добавит денег сейчас и платежи позже.')
 put("if(a===id||a==='story:'+id)","if((a===id||a==='story:'+id)&&id!=='tax')")
 put("'<footer>'+ui52('go',s.jobs",`(s.phase==='plan'&&!hide?'<small>Неделя '+s.week+' / 4 · осталось задач '+tasks().filter(k=>k.pending).length+'</small>':'')+
    '<footer>'+ui52('go',s.jobs`)
 put('</head>',`<style>
.now52,.weekBrief,.cash52{display:block;background:#193854;color:#eaf6ff;border-radius:13px;padding:12px 14px;font:500 13px/1.45 Manrope,Arial,sans-serif;margin:8px 0}
.now52 b,.weekBrief b{color:#97e6ff;display:block;margin-bottom:3px}
.weekBrief progress{width:100%;height:7px;display:block;margin:7px 0;accent-color:#58d4bd}
.weekBrief small,.now52 small,.cash52 small{display:block;color:#b9daef;margin-top:6px;line-height:1.45}
</style></head>`)
 return h
}
