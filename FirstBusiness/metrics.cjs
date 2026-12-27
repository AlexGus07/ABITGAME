'use strict'
const fs=require('fs'),sharp=require('sharp')
const summarize=prefix=>{
 const runs=[0,1,2].map(n=>require('./evidence/'+prefix+'-'+n+'.json').result)
 const dt=runs.flatMap(r=>r.rows.slice(1).map((a,i)=>a.t-r.rows[i].t)).sort((a,b)=>a-b)
 const mean=a=>a.reduce((x,y)=>x+y)/a.length
 const summary={fps:1000/mean(dt),ms:mean(dt),p95:dt[Math.ceil(.95*dt.length)-1],max:dt.at(-1)}
 for(const key of ['submit','renderCPU','gpuMean','calls','triangles','bytes'])summary[key]=mean(runs.map(r=>r[key]))
 console.log(prefix,summary)
 return summary
}
async function clip(file){
 const image=await sharp('evidence/'+file+'.png').extract({left:310,top:160,width:740,height:410}).removeAlpha().raw().toBuffer()
 let white=0,black=0
 for(let i=0;i<image.length;i+=3){
  if(Math.min(image[i],image[i+1],image[i+2])>=253)white++
  if(Math.max(image[i],image[i+1],image[i+2])<=2)black++
 }
 return {file,pixels:image.length/3,white,black}
}
;(async()=>{
 const data={before:summarize('before'),after:summarize('after'),clipping:[]}
 for(const f of ['before-cafe','after-cafe','original-sun','game-sun','original-shade','game-shade','original-mfc','game-mfc','original-bank','game-bank'])data.clipping.push(await clip(f))
 console.table(data.clipping)
 fs.writeFileSync('evidence/metrics.json',JSON.stringify(data,null,2))
})()
