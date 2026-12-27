/** Presentation only. Read simulations and ledger rows without mutating state. */
module.exports=h=>{
 const put=(a,b)=>{if(!h.includes(a))throw Error(a);h=h.replace(a,()=>b)}
 const start=h.indexOf('function preview(){\n let r=E.simulate(s);'),end=h.indexOf('function show(id,keep=false)',start)
 if(start<0||end<0)throw Error('preview')
 h=h.slice(0,start)+`let initialPlan
function warning52(r){
 return r.shortage?'<div class="warn52">Не хватает '+money(r.shortage)+' до первой оплаты. Уменьшите рекламу или расходы на смену'+(b().contract?' либо повысьте аванс':'')+'.</div>':''
}
function later52(r){
 const bills=(r.receipts||[]).filter(v=>v.from===s.week&&v.amount>0)
 return bills.length?'<p class="later52">'+(done()?'В выручке уже есть ':'В прогноз выручки входит ')+money(bills.reduce((a,v)=>a+v.amount,0))+' с отсрочкой. В кассе этих денег пока нет. '+bills.map(v=>'Неделя '+v.due+' · '+money(v.amount)).join(' / ')+'.</p>':''
}
function overview52(r){
 const fact=done(),v=r.tax||{},due=(v.due||0)+(fact?0:v.paid||0)
 const loan=r.credit?.rows?.find(x=>x.week>=s.week+Number(fact))
 const pending=(r.receipts||[]).slice().sort((a,b)=>a.due-b.due)
 const locked=v.held||0
 return '<section class="cash52"><b>'+(fact?'Факт':'План')+' · неделя '+s.week+'</b>'+
 line('Деньги сейчас',money(tot().cash))+
 line('Что ещё поступит',money(pending.reduce((a,x)=>a+x.amount,0)))+
 (pending.length?'<small>После закрытия недели · '+pending.map(x=>'нед. '+x.due+' · '+money(x.amount)).join(' / ')+'</small>':'')+
 line('Сколько отложить на платежи',money(due+(loan?.pay||0)))+
 '<small>Налог · '+money(due)+' · '+(fact&&s.week===4&&due?'срок прошёл, откройте налоговую':'конец недели 4')+
 (loan?'<br>Ближайший взнос · '+money(loan.pay)+' · неделя '+loan.week:'')+
 '<br>В резерве '+(fact?'':'по плану ')+money(locked)+'. Это часть кассы, не расход.</small>'+
 line(fact?'Прибыль за неделю':'Прогноз прибыли',signed(r.week.profit))+
 (!fact?line('Прогноз кассы после хода',money(r.t.cash)):'')+later52(r)+warning52(r)+'</section>'
}
function comparison52(before,after){
 const paid=r=>r.rows.reduce((a,x)=>a+Math.max(0,-(x.cash||0)),0)
 const row=(title,f)=>'<span>'+title+'</span><b>'+money(f(before))+'</b><b>'+money(f(after))+'</b>'
 return '<section class="compare52"><span>Прогноз</span><span>Без изменения</span><span>С изменением</span>'+
 row('Потратим',paid)+row('Прибыль',r=>r.week.profit)+row('Остаток',r=>r.t.cash)+'</section>'+warning52(after)
}
function preview(){
 const r=E.simulate(s)
 return comparison52(initialPlan||r,r)
}
`+h.slice(end)
 put("const live=['bank','deal','advert','event','staff'].includes(id);",`const live=['bank','deal','advert','event','staff'].includes(id)
 if(!keep&&(live||id==='startPlan'))initialPlan=E.simulate(s)`)
 put("return contractSteps(r)+box(line('Маржа", "return later52(r)+contractSteps(r)+box(line('Маржа")
 put("return funnel(r)+box(moneyRows(r.week)", "return overview52(r)+'<details><summary>Подробнее · расчёт и операции</summary>'+funnel(r)+box(moneyRows(r.week)")
 put("learn('Заявка и конверсия','Кассовый разрыв','Валовая маржа','Лимит бюджета')", "learn('Заявка и конверсия','Кассовый разрыв','Валовая маржа','Лимит бюджета')+'</details>'")
 put("return '<p>'+(done()?'Итоги':'Прогноз')+' недели '", "return overview52(r)+'<details><summary>Подробнее · показатели и журнал</summary>'+r.rows.map(x=>line(x.label,signed(x.cash??0))).join('')+'<p>'+(done()?'Итоги':'Прогноз')+' недели '")
 const i=h.indexOf('modals.explain52='),j=h.indexOf('\n}]',i)
 h=h.slice(0,j)+"+'</details>'"+h.slice(j)
 put("(s.phase==='plan'?weekCoach():'' )".replace("'' )","'')"),"(s.phase==='plan'?overview52(E.simulate(s))+weekCoach():'')")
 put("return head(b().name,audience[s.id])+line('Стартовый капитал'", "return head(b().name,audience[s.id])+(s.phase==='place'?comparison52(initialPlan||r,r):'')+line('Стартовый капитал'")
 put("'+opt.desc+'</small><em>Спрос", "'+opt.desc+'</small>'+comparison52(E.simulate(s),r)+'<em>Спрос")
 put('</head>',`<style>
.compare52{display:grid;grid-template-columns:1fr 1.24fr 1.24fr;gap:3px 6px;font:600 12px/1.35 Manrope,Arial,sans-serif;text-align:right;width:100%;margin:5px 0;font-variant-numeric:tabular-nums}
.compare52 span:nth-child(3n+1){text-align:left}
.compare52>*:nth-child(3n){color:#8bf3dc}
.compare52 b{white-space:nowrap}
.cash52 .between{margin-top:7px;gap:6px;align-items:baseline}
.cash52 .between strong{white-space:nowrap}
.warn52,.later52{padding:7px 9px;border-radius:8px;color:#ffe4ae!important;background:#493624;font-size:12px;line-height:1.35;margin-top:6px}
.later52{color:#d9efff!important;background:#224761}
body dialog .dialogFoot:has(.compare52){flex-wrap:wrap}
body dialog #preview:has(.compare52){flex:1 1 270px;min-width:0}
@media(max-width:550px){.compare52{font-size:11px}body dialog .dialogFoot:has(.compare52){padding:6px 12px;gap:3px}body dialog .dialogFoot:has(.compare52) button{width:100%!important;min-height:36px}}
</style></head>`)
 return h
}
