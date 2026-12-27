'use strict'
// Usage: node logic_test.cjs <directory containing the three standalone games>
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const fs=require('node:fs')

/** Drive the real document handlers. Travel, timers and expensive 3D are outside this suite. */
function campaignSuite(){
  const issues=[],runs=[],menus=new Set()
  function check(ok,label,actual){
    if(!ok) issues.push({label,actual})
  }
  function click(action,attr='a'){
    const selector='[data-'+attr+'="'+action+'"]'
    const el=(modal.open&&modal.querySelector(selector))||panel.querySelector(selector)||document.querySelector(selector)
    if(!el)throw Error('Missing '+selector+' for '+s.id+' '+s.phase+' '+s.week+' '+dialog)
    el.click()
  }
  function menu(id){
    show(id)
    menus.add(id)
    const bad=modal.textContent.match(/.{0,55}(?:NaN|не\s*число|undefined|Infinity).{0,30}/i)
    check(!bad,'Invalid text in '+id,bad?.[0])
  }
  function field(key,value){
    const el=document.querySelector('[data-field='+key+']')
    if(el.type==='checkbox')el.checked=value
    else el.value=value
    el.dispatchEvent(new Event('input',{bubbles:true}))
  }
  function balanced(){
    const t=tot()
    return t.cash+t.ar+t.deposit+t.inventory-t.debt-t.tax===D.start+t.profit &&
      t.ar===s.receipts.reduce((v,r)=>v+r.amount,0) && t.cash>=0 && t.tax>=0
  }
  function startCase(id){
    restart(true,D.code)
    if(id>1)click('moreShops')
    click('pick:'+id)
    closeModal()
    click('place:1')
    click('register')
    routes52.clear()
    click('form:0')
    click('regime:'+(id%2))
    field('okved',id)
    field('packet',true)
    click('apply')
    tickWork(true)
    click('bank')
    click('openAccount')
    routes52.clear()
    click('clause:1')
    for(let i=0;i<7;i++)click('termPick:'+i)
    click('amend:fixed')
    click('launch')
    tickWork(true)
    check(s.phase==='plan'&&s.account&&s.fiscal&&s.opened,'Opening '+id,s.phase)
  }
  function planWeek(){
    for(let i=0;i<12&&nextJob();i++){
      const step=nextJob().act
      click(step)
      if(step==='encounter')click('chapter:0','ui52')
      else if(step.startsWith('story:')){
        click(step.slice(6)+':1')
        if(s.jobs?.length)tickWork(true)
      }else if(step==='tax')click('reserve:2')
      else{
        if(step==='advert'&&s.week===1&&b().contract){click('block:0'); if(s.id===1)d().ads[0]=30000}
        click('confirm')
      }
    }
    if(nextJob())throw Error('Stalled at '+nextJob().act)
  }
  profile52.open()
  click('saveProfile','ui52')
  let studio,cafe
  for(let id=0;id<D.shops.length;id++){
    startCase(id)
    for(let w=1;w<=4;w++){
      planWeek()
      const before=JSON.stringify(s),forecast=E.simulate(s)
      if(id===0||w===1) for(const menuId of ['forecast','company','marketing','businessCalc','bidding','cashdesk','resources','calendar','statement','contracts','explain52','achievements52']){
        menu(menuId)
        closeModal()
      }
      check(JSON.stringify(s.ledger)===JSON.stringify(JSON.parse(before).ledger),'Preview changed ledger '+id)
      click('turn')
      check(done()&&s.week===w&&s.results.length===w&&balanced(),'Posting '+id+' / '+w,s.phase)
      check(forecast.t.cash===tot().cash&&forecast.t.profit===tot().profit,'Wrong forecast '+id+' / '+w)
      check(E.advance(s)===s,'Duplicate weekly posting '+id+' / '+w)
      if(w<4)click('next')
    }
    for(const id of ['report','defense','reports','tax','achievements52','explain52','statement','archive']){
      menu(id)
      closeModal()
    }
    const count=()=>graph52.nodes().filter(n=>n.state===3).length
    const n=count(),cash=tot().cash
    click('replay')
    click('turn')
    check(s.phase==='final'&&n===count()&&cash===tot().cash&&balanced(),'Replay duplicated reward '+id)
    check(graph52.nodes().find(a=>a.id==='clean').state===3,'Clean tax award '+id)
    runs.push({id,awards:n,cash,profit:tot().profit})
    if(id===1)studio=E.clone(s)
    if(!id)cafe=E.clone(s)
  }
  function loadFinal(final){
    closeModal()
    s=E.clone(final);undo=oldWeek=baseline=undefined
    render()
  }
  loadFinal(studio)
  const first=s.results[0],openingFee=first.rows.find(r=>r.label.startsWith('Сайт'))?.cash
  check(!!openingFee,'No original site charge')
  click('rewind:1')
  const repeatedFee=E.simulate(s).rows.find(r=>r.label.startsWith('Сайт'))?.cash
  check(openingFee===repeatedFee,'Rewind lost website charge',{openingFee,repeatedFee,built:s.built})
  click('turn')
  check(tot().cash===first.t.cash,'Week 1 cash differs after rewind',{actual:tot().cash,expected:first.t.cash})
  click('next')
  check(!E.simulate(s).rows.some(r=>r.label.startsWith('Сайт')),'Double site charge in week 2')
  // A second rewind must keep the actual first result in the comparison.
  loadFinal(studio)
  click('rewind:1')
  d().ads[0]=40000
  render()
  click('turn')
  for(let week=2;week<=4;week++){
    click('next')
    planWeek()
    click('turn')
  }
  click('rewind:1')
  check(s.firstAttempts[1].t.cash===first.t.cash,'First attempt overwritten',{first:first.t.cash,compared:s.firstAttempts[1].t.cash})
  Object.assign(d(),{term:0,bid:0,ads:[0,0,0,0]})
  for(const term of [0,1]){
    d().term=term
    const r=E.simulate(s)
    const shown=contractSteps(r)
    check(r.bid&&!r.bid.delay&&shown.includes(line('3 · Ожидает оплаты',money(r.t.ar)))&&cityState(r).unpaid===r.t.ar&&notice(r).includes(money(r.t.ar||r.week.revenue)),'Cash tender shown as receivable',{term,received:r.bid?.price,ar:r.t.ar})
  }
  loadFinal(cafe)
  // Reconstruct week 4 from its normal snapshot without relying on the top-three effects list.
  const snap=s.results.at(-1).snapshot
  s={...s,...snap,ledger:s.ledger.slice(0,snap.ledgerSize),results:s.results.slice(0,3),phase:'plan'}
  render()
  menu('tax')
  click('late','ui52')
  click('turn')
  check(tot().tax>0,'Missing overdue tax')
  check(graph52.nodes().find(a=>a.id==='clean').state!==3,'Late filing earned clean award')
  check(!E.summary(s).ending.includes('без долга'),'Reported debt-free despite tax',tot().tax)
  menu('tax')
  const tax=tot().tax,before=tot().cash
  click('repair','ui52')
  tax52.repair()
  check(!tot().tax&&tot().cash===before-tax&&balanced(),'Repeat tax payment')
  check(graph52.nodes().find(a=>a.id==='clean').state!==3,'Late correction erased delay')
  closeModal()
  click('replay')
  Object.assign(d(),{ads:[60000,60000,60000,60000],filed:false,reserve:0})
  render()
  check(E.simulate(s).shortage>0,'Pause fixture had no shortage')
  click('pauseWeek')
  check(s.phase==='final'&&s.results.at(-1).paused&&balanced(),'Pause not applied')
  for(const name of ['report','defense','archive','marketing','explain52','tax'])menu(name)
  click('rewind:4')
  check(s.phase==='plan'&&s.results.length===3&&s.week===4&&balanced(),'Paused week cannot be revised',{phase:s.phase,week:s.week})
  if(s.phase==='plan'){
    d().ads=[0,0,0,0];d().filed=true;d().reserve=2
    render()
    click('turn')
    check(s.phase==='final'&&!tot().tax&&balanced()&&tot().cash===E.totals(cafe.ledger).cash,'Failed re-budget')
  }
  // The card fee is charged after checkout. A partial immediate payment must
  // leave enough money for the fee even when orders consume almost all cash.
  for(const [id,price,ads,team] of [
    [4,240,[60000,42000,0,0],[false,false,false]],
    [5,1470,[51000,0,0,0],[true,true,false]]
  ]){
    startCase(id)
    for(let w=1;w<=3;w++){
      Object.assign(d(),{common:1,response:0,filed:true,reserve:0,episode:story52.brief(s).opts[0]})
      s.checked={event:w,deal:w,staff:w,advert:w}
      if(w===3)Object.assign(d(),{price,ads,team,offer:true,card:true})
      render()
      if(w===3){
        const cash=E.simulate(s,{card:false}),card=E.simulate(s)
        const maxOrders=cash.sales
        let funded=maxOrders
        while(funded>0&&cash.funds+(price/2-cash.unit)*funded<Lab.acquiring(price/2*funded))funded--
        check(card.sales===funded&&card.t.cash>=0&&cash.sales>card.sales,'Card fee overdraft '+id,{cash:card.t.cash,actual:card.sales,funded})
        if(id===4){
          const withBid={bid:0,ads:[60000,37000,0,0]}
          const paid=E.simulate(s,withBid)
          const cashPaid=E.simulate(s,{...withBid,card:false})
          check(paid.t.cash>=0&&paid.t.cash<paid.bid.price&&paid.sales===cashPaid.sales,'Immediate tender covers fee',paid.sales)
          const deferred=E.simulate(s,{bid:1,ads:[0,0,0,0]})
          const outstanding=deferred.receipts.filter(v=>v.from===w).reduce((sum,v)=>sum+v.amount,0)
          check(deferred.bid?.delay&&cityState(deferred).unpaid===outstanding&&outstanding>=deferred.bid.price,'Deferred tender omitted',outstanding)
        }
      }
      click('turn')
      check(balanced(),'Cash below zero on closing '+id,tot().cash)
      if(w<3)click('next')
    }
  }
  return {issues,runs,menus:menus.size}
}

async function main(){
  const dir=path.resolve(process.argv[2]||path.join(__dirname,'original'))
  const files=fs.readdirSync(dir).filter(x=>/^First-Business-.*\.html$/i.test(x))
  if(!files.length)throw Error('No standalone game in '+dir)
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    for(const file of files){
      const page=await browser.newPage({offline:true,reducedMotion:'reduce'})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.stack))
      await page.addInitScript(()=>{
        localStorage.setItem('firstbiz.opened.v5','yes')
        localStorage.setItem('artem.lite','true')
        localStorage.setItem('artem.audio','false')
      })
      await page.goto(pathToFileURL(path.join(dir,file)).href)
      const result=await page.evaluate(campaignSuite)
      console.log(file,JSON.stringify({...result,errors}))
      if(errors.length||result.issues.length)process.exitCode=1
      await page.close()
    }
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
