'use strict'

/** Apply the same persistence fixes to each standalone 5.2 edition. */
module.exports = function patchPersistence(html) {
  const replace = (from, to) => {
    const marker = html.indexOf(from)
    if (marker === -1 || html.indexOf(from, marker + from.length) !== -1)
      throw new Error('Unexpected First Business source at ' + from.slice(0, 60))
    html = html.replace(from, () => to)
  }
  const load = html.slice(html.indexOf('let saved;'), html.indexOf('const newCode='))
  const legacy = load.includes("localStorage.getItem('firstbiz.v1')") ? "||localStorage.getItem('firstbiz.v1')" : ''
  replace(load, `/** Validate fields used by the map, business engine and results before drawing. */
function validCampaign(a){
 if(!a||!Number.isInteger(a.id)||!D.shops[a.id]||!Number.isInteger(a.place)||!D.places[a.place]||
    !['pick','place','mfc','account','lease','prep','plan','result','final'].includes(a.phase)||
    !Number.isInteger(a.week)||a.week<1||a.week>D.weeks||!/^\\d{4}$/.test(a.code))return false
 const end=['result','final'].includes(a.phase)
 if(end&&(a.week===D.weeks)!==(a.phase==='final'))return false
 const v=a.draft
 if(!Array.isArray(v?.team)||v.team.length!==3||!Array.isArray(v.blocks)||v.blocks.length!==3||
    !Array.isArray(v.ads)||v.ads.length!==4||!v.ads.every(Number.isFinite)||!Number.isFinite(v.price)||
    !a.stock||!Array.isArray(a.receipts)||!Array.isArray(a.ledger)||a.ledger[0]?.cash!==D.start||
    !Array.isArray(a.results)||a.results.length!==a.week-Number(!end)||
    !a.results.every((r,i)=>r?.w===i+1&&r.t&&r.week&&Array.isArray(r.rows)&&Array.isArray(r.effects)))return false
 try{
  if(a.phase==='final')E.summary(a)
  if(!end)E.simulate(a)
  return true
 }catch{return false}
}
/** Only use history actually present in a portable save. Never guess missing payments. */
function retryState(a){
 if(!['result','final'].includes(a.phase))return
 const last=a.results.at(-1),snap=last?.snapshot
 if(!snap||snap.id!==a.id||snap.week!==a.week||!Number.isInteger(snap.ledgerSize)||
    snap.ledgerSize<1||snap.ledgerSize+last.rows.length!==a.ledger.length)return
 const prev={...a,phase:'plan',results:a.results.slice(0,-1),ledger:a.ledger.slice(0,snap.ledgerSize)}
 for(const field of ['draft','completed','minutes','story','checked','credit','receipts','portfolio','built','stock','assets','rescueRisk'])
  prev[field]=snap[field]
 if(validCampaign(prev))return E.clone(prev)
}
function readCampaign(raw){
 try{
  const pack=JSON.parse(raw)
  if(!validCampaign(pack?.s))return
  if(!validCampaign(pack.undo))pack.undo=retryState(pack.s)
  return pack
 }catch{return}
}
let saved,saveNotice='',saveBlocked=false,restoring=false
try{
 const raw=localStorage.getItem(key)${legacy}
 if(raw!==null){
  saved=readCampaign(raw)
  if(!saved){
   // Preserve the damaged data before allowing any automatic writes.
   try{localStorage.setItem(key+'.invalid',raw)}catch{saveBlocked=true}
   saved=readCampaign(localStorage.getItem(key+'.backup'))
   saveNotice=saved?'Сохранение повреждено. Загружена резервная копия.':'Сохранение повреждено. Можно восстановить игру из файла в настройках.'
   if(saveBlocked)saveNotice+=' Автосохранение отключено.'
  }
 }
}catch{}
`)
  replace("function save(){\n  try{localStorage.setItem(key,", `function save(){
  if(restoring)return
  if(saveBlocked){$('#save').textContent='Автосохранение недоступно';return false}
  try{localStorage.setItem(key,`)
  replace("+'Сохранено на устройстве'}", "+'Сохранено на устройстве';return true}")
  replace("street.ready();guidance52.boot()", `street.ready();guidance52.boot()
if(saveNotice){
 const notifySave=()=>{toast(saveNotice);if(dialog==='identity52')$('#error52').textContent=saveNotice}
 if(cityIntro.active)window.addEventListener('firstbusiness:intro-complete',notifySave,{once:true})
 else notifySave()
}`)
  replace("btn('replay',icon('Undo2')+'Переиграть неделю','outline')",
    "(undo?btn('replay',icon('Undo2')+'Переиграть неделю','outline'):'<small>В этом сохранении нет снимка начала недели. Повтор недоступен.</small>')")
  const guard = html.split('\n').find(l => l.includes('if(!a||s.jobs?.length||a.jobs?.length'))
  if (!guard) throw new Error('Missing 5.2 import guard')
  replace(guard, `  if(s.jobs?.length)throw Error('Дождитесь завершения операции.')
  if(a?.jobs?.length||!validCampaign(a))bad()`)
  replace("memo.slice(0,3).map(n=>String(n).slice(0,500))", "memo.slice(0,3).map(n=>String(n??'').slice(0,500))")
  replace(`  if(a.phase==='final')E.summary(a)
  if(!['final','result'].includes(a.phase))E.simulate(a)
  const prior={s,undo,previous,baseline,oldWeek}`, `  const prior={s,undo,previous,baseline,oldWeek}`)
  replace(`   s=a;undo=previous=baseline=oldWeek=undefined
   routes52.clear();routes52.init();finishTour();closeSheet();render();closeModal();district?.reset();toast('Прогресс восстановлен')
  }catch{({s,undo,previous,baseline,oldWeek}=prior);render();bad()}`, `   restoring=true
   s=a;undo=retryState(a);previous=baseline=oldWeek=undefined
   render()
   restoring=false
   if(!save())throw Error('Записать прогресс не удалось. Освободите место в браузере. Текущая игра сохранена.')
  }catch(err){
   const failedWrite=!restoring
   ;({s,undo,previous,baseline,oldWeek}=prior)
   restoring=true
   try{render()}finally{restoring=false}
   if(failedWrite)throw err
   bad()
  }
  routes52.clear();routes52.init();finishTour();closeSheet();closeModal();district?.reset();toast('Прогресс восстановлен')`)
  return html
}
