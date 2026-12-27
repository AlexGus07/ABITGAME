'use strict'
// Integration | FirstBusiness/qa_test.cjs | BLOCKING
// Usage: node qa_test.cjs <directory containing all three standalone games>
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const {pathToFileURL} = require('node:url')

/** Drive the actual file picker and export buttons in a disposable browser profile. */
async function test_transfer_preserves_replay(page) {
  await page.evaluate(() => {
    profile52.open()
    document.querySelector('[data-ui52=saveProfile]').click()
    const profile = s.profile52
    s = E.start(1,'2408')
    s.phase='plan'
    s.profile52=profile
    s.draft.blocks[0]=true
    s.memo=[null,'Договор «Маяк»']
    render()
  })
  for (let week=1;week<=4;week++) {
    const expected = await page.evaluate(() => {
      const old = E.clone(s)
      s=E.advance(s)
      render()
      show('backup')
      return {amount:tot().cash,ledger:old.ledger,results:old.results}
    })
    const event=page.waitForEvent('download')
    await page.locator('[data-lab=savefile]').click()
    const download=await event
    const buffer=await fs.readFile(await download.path())
    await page.evaluate(()=>{restart(true,'1234');show('backup')})
    await page.locator('#loadGame').setInputFiles({name:'save.json',mimeType:'application/json',buffer})
    await page.waitForFunction(()=>!modal.open||!!document.querySelector('#loadStatus')?.textContent)
    assert.equal(await page.evaluate(()=>document.querySelector('#loadStatus')?.textContent||''),'')
    await page.reload()
    assert.equal(await page.evaluate(()=>s.code),'2408')
    const replay=await page.evaluate(()=>{
      document.querySelector('#panel [data-a=replay]')?.click()
      return {phase:s.phase,week:s.week,ledger:s.ledger,results:s.results,memo:s.memo}
    })
    assert.equal(replay.phase,'plan','Replay failed after import, week '+week)
    assert.equal(replay.week,week)
    assert.deepEqual(replay.ledger,expected.ledger)
    assert.deepEqual(replay.results,expected.results)
    assert.deepEqual(replay.memo,['','Договор «Маяк»'])
    assert.equal(await page.evaluate(()=>{
      s=E.advance(s)
      const amount=tot().cash
      if(s.phase==='result')s=E.following(s)
      render()
      return amount
    }),expected.amount)
  }
}

/** Corrupt and legacy saves must not replace good progress silently. */
async function test_import_rejects_bad_data(page) {
  const out=await page.evaluate(()=>{
    const old = E.clone(s)
    delete old.results.at(-1).snapshot
    practiceDesk.restore({s:old})
    const unavailable=!document.querySelector('#panel [data-a=replay]')&&document.querySelector('#panel').textContent.includes('Повтор недоступен')
    const raw=localStorage.getItem(key), damaged=E.clone(old)
    delete damaged.draft.ads
    let bad=false, quota=false
    try {practiceDesk.restore({s:damaged})} catch {bad=true}
    const write=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){
      if(k===key)throw new DOMException('quota','QuotaExceededError')
      return write.call(this,k,v)
    }
    try {practiceDesk.restore({s:E.start(0,'6789')})} catch {quota=true}
    finally {Storage.prototype.setItem=write}
    const kept=localStorage.getItem(key)===raw&&JSON.stringify(s)===JSON.stringify(old)
    localStorage.setItem(key+'.backup',raw)
    localStorage.setItem(key,JSON.stringify({s:damaged}))
    return {unavailable,bad,quota,kept}
  })
  assert.deepEqual(out,{unavailable:true,bad:true,quota:true,kept:true})
  await page.reload()
  assert.deepEqual(await page.evaluate(()=>[s.phase,s.code,!!localStorage.getItem(key+'.invalid'),!!document.querySelector('#toast').textContent]),['final','2408',true,true])
  await page.evaluate(()=>localStorage.setItem(key,'{'))
  await page.reload()
  assert.deepEqual(await page.evaluate(()=>[s.phase,s.code,localStorage.getItem(key+'.invalid')]),['final','2408','{'])
}

/** Reload during registration, then restart before the pending transition can change campaigns. */
async function test_transitions_cancel_cleanly(page) {
  await page.evaluate(()=>{
    restart(true,'1200')
    s.phase='mfc'
    scheduleWork('apply','Регистрация',120)
  })
  await page.reload()
  assert.deepEqual(await page.evaluate(()=>{
    const job=s.jobs?.[0]?.type
    tickWork(true)
    tickWork(true)
    return [job,s.phase,s.completed?.length]
  }),['apply','account',1])
  await page.evaluate(()=>{
    s.phase='lease'
    scheduleWork('launch','Договор и поставка',120)
    restart(true,'1111')
    tickWork(true)
  })
  await page.reload()
  assert.deepEqual(await page.evaluate(()=>[s.code,s.phase,s.jobs?.length||0,s.ledger.length,!!s.profile52]),['1111','pick',0,1,true])
}

/** Exercise both calendars with game actions, simulated delivery times and simulated date changes. */
async function test_practice_runs_seven_days(page) {
  const demoOnly=page.url().endsWith('-Demo.html')
  const launch = async edition => {
    await page.evaluate(({kind,demoOnly})=>{
      document.querySelector('[data-street=practice]').click()
      if(!demoOnly)document.querySelector('[data-street='+kind+']').click()
    },{kind:edition,demoOnly})
    await page.frameLocator('#practiceFrame').locator('body').waitFor()
    return page.frames().at(-1)
  }
  const leave=()=>page.evaluate(()=>document.querySelector('[data-street=return]').click())
  for(const edition of (demoOnly?['demo']:['demo','calendar'])){
    const frame=await launch(edition)
    const businesses=await frame.evaluate(()=>{
      // Isolated simulations use the game's business keys and pricing in this edition.
      for(const shop of D.shops){
        let q={...profile('Мира',Array(13).fill(0),'2408'),zone:'UTC',date:'2026-03-02'}
        for(const command of [['place',0],['shop',shop.key],['register',1,12],['account']])q=act(q,command)
        for(let i=0;i<7;i++){
          if(i){
            if(isDemo)demoDateNext(q)
            else rollDay(q,Date.parse(q.date+'T12:00:00Z')+86400000)
          }
          act(q,['ready'])
          const r=E.simulate(q)
          const qty=Math.max(1,Math.min(r.capacity,r.queue))-q.inventory.qty
          if(qty>0){act(q,['buy',0,qty],0);arrive(q,q.ship.end)}
          for(let j=0;j<3;j++)act(q,['work'])
          act(q,['answer',challenge(q).correct])
          q=act(q,['finish'])
          if(!q.closed||q.results.length!==i+1||!Number.isFinite(q.results[i].t.cash))
            throw Error('Day '+(i+1)+' not posted for '+shop.key)
        }
        if(q.results.filter(r=>r.fair).length!==1)throw Error('Incorrect fair award for '+shop.key)
      }
      return D.shops.length
    })
    assert.equal(businesses,16)
    page.once('dialog',dialog=>dialog.accept())
    const run=await frame.evaluate(()=>{
      begin(false)
      enter()
      const cmd=(...args)=>{
        run(args,'today')
        if(toast.textContent)throw Error(toast.textContent)
      }
      cmd('place',0)
      cmd('shop','design')
      cmd('register',1,12)
      cmd('account')
      cmd('loan',0,40000,8)
      const outcomes=[]
      for(let i=0;i<7;i++){
        if(i){if(isDemo)demoNext();else{timeOffset+=86400000;updateDay()}}
        if(i===1){
          const before=JSON.stringify(s.ledger)
          cmd('ready')
          cmd('buy',0,1)
          restartDay()
          if(s.ship||s.ready||s.results.length!==1||JSON.stringify(s.ledger)!==before)
            throw Error('Day restart retained payment, order or removed history')
        }
        cmd('ready')
        cmd('price',[16000,17500,15800,18000,17000,16000,18500][i])
        cmd('terms',50,1)
        if(i===2||i===5)cmd('ads',0,2500)
        const r=E.simulate(s),amt=Math.max(1,Math.min(r.capacity,r.queue))-s.inventory.qty
        if(amt>0){cmd('buy',0,amt);arrive(s,s.ship.end)}
        for(let j=0;j<3;j++)cmd('work')
        cmd('answer',challenge(s).correct)
        cmd('finish')
        const closed=JSON.stringify(s)
        run(['finish'],'result')
        if(!s.closed||closed!==JSON.stringify(s))throw Error('Double posting at day '+(i+1))
        for(const v of ['reports','result','today','menu','finance','learn','mentor','academy'])show(v)
        outcomes.push(s.results.at(-1).t.cash)
      }
      return {outcomes,fair:s.results.at(-1).fair,key:storeKey}
    })
    assert.equal(run.outcomes.length,7)
    assert.ok(run.fair)
    assert.equal(run.key,'snp-'+edition+'-v1.')
    await leave()
    const reloaded=await launch(edition)
    assert.deepEqual(await reloaded.evaluate(()=>{
      begin(false)
      resume()
      return s.results.map(r=>r.t.cash)
    }),run.outcomes)
    await leave()
    assert.deepEqual(await page.evaluate(()=>[s.code,s.phase]),['1111','pick'])
  }
}

async function main(){
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-webgl','--mute-audio']})
  try{
    for (const edition of ['','-Demo','-Neutral']){
      const name='First-Business-5.2-Qwen'+edition+'.html'
      const context=await browser.newContext({offline:true})
      try{
        const page=await context.newPage()
        page.setDefaultTimeout(7500)
        const errors=[]
        page.on('pageerror',err=>errors.push(err.message))
        await page.addInitScript(()=>{
          if(location.protocol!=='file:')return
          for(const [k,v] of Object.entries({'artem.lite':'true','artem.audio':'false','district.reduce':'true','firstbiz.opened.v5':'yes'})) localStorage.setItem(k,v)
        })
        await page.goto(pathToFileURL(path.resolve(process.argv[2]||'work',name)).href)
        for(const test of [test_transfer_preserves_replay,test_import_rejects_bad_data,test_transitions_cancel_cleanly,test_practice_runs_seven_days]){
          await test(page)
          assert.deepEqual(errors,[])
          console.log(name,test.name,'PASS')
        }
      }finally{await context.close()}
    }
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
