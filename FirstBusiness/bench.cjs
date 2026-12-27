const {open,enter}=require('./browser.cjs'),fs=require('fs')
async function start(page){
 await enter(page)
 return page.evaluate(async()=>{
  if(!jump.hidden)skip()
  document.querySelector('[data-a="pick:0"]').click()
  street.enter()
  if(!street.walking||!window.city3D)throw Error('No 3D walk')
  await new Promise(resolve=>{
   const collect=cityView.collect
   cityView.collect=(r,v)=>{collect(r,v);window.rr=r;cityView.collect=collect;resolve()}
   city3D.redraw()
  })
  const gl=rr.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
  return {version:window.__THREE__,gl:gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL||gl.RENDERER),timer:!!gl.getExtension('EXT_disjoint_timer_query_webgl2'),pos:street.me,canvas:[gl.drawingBufferWidth,gl.drawingBufferHeight]}
 })
}
async function bench(page,count){
 return page.evaluate(async count=>{
  const rows=[],gl=rr.getContext(),sub=gl.bufferSubData,renderFrame=rr.render,collect=cityView.collect,paint=city3D.paint
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2'),pending=[],gpu=[]
  let bytes=0,cpu=0,t0=0,index=-12
  gl.bufferSubData=function(...a){bytes+=(a[4]||a[2].length-(a[3]||0))*a[2].BYTES_PER_ELEMENT;return sub.apply(this,a)}
  rr.render=function(...a){if(ext){
    if(gl.getParameter(ext.GPU_DISJOINT_EXT))gpu.length=0
    while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){
     const q=pending.shift()
     gpu.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6)
     gl.deleteQuery(q)
    }
    if(index>=0){const q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q);pending.push(q)}
   }
   let t=performance.now();renderFrame.apply(this,a);cpu=performance.now()-t
   if(ext&&index>=0)gl.endQuery(ext.TIME_ELAPSED_EXT)}
  city3D.paint=()=>{
   t0=performance.now()
   const x=.1+Math.sin(index*Math.PI*2/count)*.92
   Object.assign(street.me,{x,z:9.36,dir:Math.sign(Math.cos(index*Math.PI*2/count))*Math.PI/2,walk:true,cycle:index*.115})
   paint()
  }
  await new Promise(resolve=>{
   cityView.collect=(r,v)=>{
    collect(r,v)
    let t=performance.now()
    if(index>=0)rows.push({index,t,bytes,cpu,submit:t-t0,calls:r.info.render.calls,tris:r.info.render.triangles,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight})
    bytes=0
    if(++index>count){cityView.collect=collect;resolve()}else city3D.redraw()
   }
   city3D.redraw()
  })
  for(const q of pending)gl.deleteQuery(q)
  gl.bufferSubData=sub;rr.render=renderFrame;city3D.paint=paint
  const sorted=rows.slice(1).map((r,i)=>({frame:r.index,ms:r.t-rows[i].t})).sort((a,b)=>a.ms-b.ms)
  const mean=k=>rows.reduce((s,r)=>s+r[k],0)/rows.length,ms=(rows.at(-1).t-rows[0].t)/count
  return {gpuSamples:gpu.length,gpuMean:gpu.length?gpu.reduce((a,b)=>a+b)/gpu.length:null,frames:count,fps:1000/ms,ms,p95:sorted[Math.ceil(count*.95)-1].ms,worst:sorted.slice(-3),calls:mean('calls'),triangles:mean('tris'),bytes:mean('bytes'),renderCPU:mean('cpu'),submit:mean('submit'),sizes:[...new Set(rows.map(r=>r.width+'x'+r.height))],rows}
 },count)
}
module.exports={start,bench}
if(require.main===module)(async()=>{
 const [, ,folder='original',label='before',count='90',runs='1']=process.argv
 const {browser,page,errors}=await open(folder)
 try{
 const info=await start(page);info.browser=browser.version();console.log(info)
 const shot=async n=>{await page.evaluate(()=>window.dispatchEvent(new Event('resize')));await page.waitForTimeout(700);await page.screenshot({path:'evidence/'+label+'-'+n+'.png'})}
 await page.evaluate(()=>{street.me.z=9.36;city3D.redraw()})
 await shot('cafe')
 for(let i=0;i<+runs;i++){
 const result=await bench(page,+count);const {rows,...stats}=result;console.log(stats)
 fs.writeFileSync('evidence/'+label+'-'+i+'.json',JSON.stringify({info,result,errors},null,2))
 }
 await page.evaluate(()=>{street.me.walk=false;street.me.dir=Math.PI;street.me.cycle=0;street.me.x=-5.3;city3D.redraw()});await shot('west')
 await page.evaluate(()=>{street.me.x=5.45;city3D.redraw()});await shot('east')
 await page.evaluate(()=>{street.exit();district.reset();district.control('finish')});await shot('map')
 }finally{await browser.close()}
})()
