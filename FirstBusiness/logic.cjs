'use strict'

/** Reuse the game's own snapshot schema and amounts in each standalone edition. */
module.exports = function applyCampaignCorrections(html){
  const original=html.match(/r\.snapshot=(\{completed:s\.completed[^\r\n]+\})/)
  if(!original)throw Error('Missing week snapshot')
  const schema=original[1].replace('checked:s.checked,','checked:s.checked,rescueRisk:s.rescueRisk,')
  const changes=[
    // Both paths need the state before any payment, stock return or schedule shift.
    ['function advance(s){','function weekSnapshot(s){return '+schema+'}\nfunction advance(s){'],
    [original[0],'r.snapshot=weekSnapshot(s)'],
    ['return {neighborhoods,taxCase,weekStory,start,','return {neighborhoods,taxCase,weekStory,weekSnapshot,start,'],
    ['n.results.push({w,tax,paused:true,','n.results.push({w,tax,snapshot:E.weekSnapshot(state),due:0,paused:true,'],
    // JSON omits optional keys. Do not retain website purchases and other later decisions.
    ['...E.clone(copy),assets:copy.assets||[]', '...E.clone(copy),built:copy.built,checked:copy.checked,rescueRisk:copy.rescueRisk,assets:copy.assets||[]'],
    ["+go('rewind:4','Пересобрать бюджет недели')", "+(r.snapshot?go('rewind:4','Пересобрать бюджет недели'):undo?go('replay','Пересобрать бюджет недели'):'')"],
    // Replaying the same week several times still compares with the first attempt.
    ['oldWeek=E.clone(first)', 'oldWeek=E.clone(s.firstAttempts?.[i]||first)'],
    ['oldWeek=oldWeek||s.results.at(-1)', 'oldWeek=oldWeek||s.firstAttempts?.[s.week]||s.results.at(-1)'],
    // Include only unpaid amounts from this week's invoices, including deferred tenders.
    ['function contractSteps(r){', `function weekReceivables(r){
 return r.week.revenue-r.now-(r.bid&&!r.bid.delay&&!r.shortage&&!r.overloaded?r.bid.price:0)
}
function contractSteps(r){`],
    ["'3 · Ожидает оплаты',money(r.week.revenue-r.now)", "'3 · Ожидает оплаты',money(weekReceivables(r))"],
    ["r.week.revenue>r.now?'Ждём за неделю · '+money(r.week.revenue-r.now):'Оплата · '+money(r.now)", "weekReceivables(r)>0?'Ждём за неделю · '+money(weekReceivables(r)):'Оплата · '+money(r.week.revenue)"],
    ['unpaid:r.week.revenue-r.now,', 'unpaid:weekReceivables(r),'],
    // Fees settle at the end of the shift. Preserve the existing capacity limit and
    // all earlier charges. An immediately paid tender can cover the final fee.
    ['const sales=shortage?0:Math.min(capacity,queue,available);',
     `let sales=shortage?0:Math.min(capacity,queue,available);
  if(d.card&&sales){
    const closingCash=funds+fx.hold+(s.results.at(-1)?.tax?.held||0)+(bid&&!bid.delay&&!overloaded?bid.price:0)
    while(sales>0&&closingCash+(immediate-unit)*sales<Lab.acquiring(immediate*sales))sales--
  }`],
    // An accrual has no cash effect. No payment is due in a suspended week.
    ['line(o.label,signed(o.cash))','line(o.label,signed(o.cash??0))'],
    ["line('Платёж банку',money(r.due))","line('Платёж банку',money(r.due??0))"],
    // Label outstanding taxes without changing scores, earning rules or amounts.
    ["stable&&growth?'Устойчивый рост':!t.debt?", "s.phase==='final'&&t.tax>0?'Прибыль с задолженностью по налогу':stable&&growth?'Устойчивый рост':!t.debt?"]
  ]
  for(const [oldText,newText] of changes){
    const position=html.indexOf(oldText)
    if(position<0||html.indexOf(oldText,position+oldText.length)!==-1)throw Error('Campaign patch mismatch: '+oldText)
    html=html.replace(oldText,()=>newText)
  }
  return html
}
