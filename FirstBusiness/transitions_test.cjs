/** Check camera ownership when switching campaigns or transferring a save. */
const {open,enter}=require('./browser.cjs'),assert=require('node:assert/strict')
const folder=process.argv[2]||'game'
;(async()=>{
 const {browser,page,errors}=await open(folder)
 try{
 await enter(page)
 const state=await page.evaluate(()=>{
  const pos=()=>[street.me.x,street.me.z]
  skip();const first=pos(),copy=E.clone(s)
  document.querySelector('[data-a="pick:0"]').click()
  closeModal()
  const access=[...document.querySelectorAll('[data-a=settings]')].some(b=>b.offsetWidth)
  show('backup')
  practiceDesk.restore({s:E.clone(copy)})
  const imported={access,phase:s.phase,walking:document.body.classList.contains('onFoot'),visible:!!document.querySelector('[data-street=switch]')}
  street.exit()
  routes52.clear()
  const [x,z]=paths.pos(paths.coords.get('bank_tower'));Object.assign(street.me,{x,z})
  restart()
  const fresh=pos()
  const invalid=E.clone(copy);invalid.spot52=[500,-1000]
  show('backup');practiceDesk.restore({s:invalid})
  const recovered=pos()
  const shop=E.clone(copy);shop.phase='place';shop.spot52=[x,z]
  show('backup');practiceDesk.restore({s:shop})
  return {first,imported,fresh,recovered,expected:[x,z],actual:pos()}
 })
 console.log(state)
 assert.deepEqual(errors,[])
 assert.equal(state.imported.walking,false)
 assert.deepEqual(state.first,state.fresh)
 assert.deepEqual(state.first,state.recovered)
 assert.deepEqual(state.expected,state.actual)
 }finally{await browser.close()}
})()
