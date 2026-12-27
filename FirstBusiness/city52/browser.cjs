const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
async function open(folder='original',edition='',viewport={width:1366,height:768},init=()=>{},args=[]){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--mute-audio',...args]})
 const page=await browser.newPage({viewport,deviceScaleFactor:1,offline:true})
 await page.route(/^https?:/,r=>r.abort())
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,600))})
 page.on('console',m=>{if(/error|warning/.test(m.type()))console.log(m.text().slice(0,240))})
 await page.addInitScript(()=>{localStorage.setItem('firstbiz.notice.01','yes');localStorage.setItem('firstbiz.opened.v5','yes');localStorage.setItem('artem.audio','false');localStorage.setItem('ng.quality','balanced')})
 await page.addInitScript(init)
 const url=pathToFileURL(path.resolve(folder,'First-Business-5.2-Qwen'+edition+'.html')).href
 await page.goto(url)
 page.setDefaultTimeout(10000)
 return {browser,page,errors,url}
}
async function enter(page){
 await page.locator('[data-ui52=saveProfile]').click()
 await page.waitForTimeout(1400)
}
module.exports={open,enter}
if(require.main===module)(async()=>{
 const {browser,page}=await open()
 try{
 console.log(await page.evaluate(()=>[document.body.innerText.slice(-650),typeof cityView,typeof district,Object.keys(window.city3D||{}),document.querySelectorAll('canvas').length]))
 await enter(page)
 console.log(await page.evaluate(()=>[document.body.innerText.slice(0,700), [...document.querySelectorAll('canvas')].map(c=>[c.width,c.height,!!c.getContext('webgl2')])]))
 await page.screenshot({path:'evidence/start.png'})
 }finally{await browser.close()}
})()

