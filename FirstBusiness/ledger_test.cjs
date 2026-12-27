const fs=require('fs'),vm=require('vm')
const html=fs.readFileSync(process.argv[2]||'original/First-Business-5.2-Qwen.html','utf8')
const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(x=>x.includes('const Lab=')||x.includes('function premises('))
const {E,D,story52}=vm.runInNewContext(js.join('\n')+'\n;({E:Engine,D:DATA,story52})',{money:String,signed:String})
function state(id,code='2408',place=1){
 const s=E.start(id,code,true);Object.assign(s,{fiscal:true,taxMode:0,opened:true,account:true,phase:'plan',place})
 s.story=E.weekStory(s)
 return s
}
const assert=require("node:assert/strict")
let turns=0,branches=0,credits=0,orders=0
for(let id=0;id<10;id++){
 for(const loan of [-1,0,1])for(const duration of [2,4,8]){
  let s=state(id)
  Object.assign(s.draft,{loan,duration,amount:50000,advance:D.shops[id].contract?75:0,term:0})
  s.taxMode=duration===8?1:0
  for(let week=1;week<=4;week++){
   const d=s.draft
   Object.assign(d,{path:s.story.path?1:undefined,common:1,response:1,filed:true,reserve:2,episode:story52.brief(s).opts[0],card:true})
   if(id===0&&week===3)d.build='branch'
   if(week===1)d.bid=0; if(week===1&&id===0)d.path=0
   if(week===2)d.bid=1
   if(E.simulate(s).overloaded){assert.throws(()=>E.advance(s),/мощность/);d.team[1]=true} const r=E.simulate(s)
   assert(!r.shortage&&!r.overloaded,JSON.stringify({id,loan,duration,week,short:r.shortage,over:r.overloaded}))
   s=E.advance(s)
   const final=E.totals(s.ledger)
   assert.equal(final.cash,r.t.cash)
   assert.equal(final.cash+final.ar+final.deposit+final.inventory-final.tax-final.debt,D.start+final.profit)
   assert.equal(final.ar,s.receipts.reduce((v,r)=>v+r.amount,0))
   assert.equal(final.debt,s.credit?.rows.filter(v=>v.week>week).reduce((v,r)=>v+r.body,0)||0)
   if(r.bid)orders++
   if(s.credit&&week===1)credits++
   if(week===4&&s.assets?.includes('branch')){
    branches++
    assert.equal(s.ledger.filter(v=>v.label.includes('Вторая точка')).length,1)
    assert.equal(s.ledger.find(v=>v.label.includes('Развитие'))?.cash,-9000)
   }
   assert.equal(E.advance(s),s)
   turns++
   if(week<4)s=E.following(s)
  }
 }
}
console.log(process.argv[2],{turns,branches,credits,orders})



