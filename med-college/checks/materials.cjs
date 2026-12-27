const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1360,height:910},reducedMotion:'reduce'})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()!=='log')console.log(m.text().slice(0,200))})
 const url='http://127.0.0.1:8246/'
for(let mode of ['before','after']){
 if(mode==='before')await page.route('**/scene.js',async route=>{
 const res=await route.fetch()
 await route.fulfill({response:res,body:(await res.text()).replace(/gl_FragColor=vec4\(c,.*;/,'gl_FragColor=vec4(vec3(.76,.79,.84)*(.45+.5*max(dot(normalize(vec3(-.6,.8,1.)),n),0.)),1.);')})
 })
 else await page.unroute('**/scene.js')
 await page.goto(url)
 await page.waitForSelector('#model.ready')
 await page.addStyleTag({content:'.controls{visibility:hidden}'})
 for(let name of ['heart','scope','pressure','bottle']){
 if(name!=='heart')await page.locator('#next').evaluate(el=>el.click())
 await page.waitForSelector('#model.ready')
 await page.waitForTimeout(200)
 await page.locator('#model').screenshot({path:'checks/'+name+'-'+mode+'.jpg',quality:94})
 }
}
}finally{await b.close()}
})()
