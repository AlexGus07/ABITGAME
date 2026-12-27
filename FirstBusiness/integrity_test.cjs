'use strict'
const fs=require('fs'),assert=require('node:assert/strict'),hash=data=>require('crypto').createHash('sha256').update(data).digest('hex')
for(const dir of ['original','game']){
 for(const row of fs.readFileSync(dir+'/SHA256SUMS.txt','utf8').trim().split(/\r?\n/)){
  const [expected,file]=row.split('  ')
  const data=fs.readFileSync(dir+'/'+file)
  assert.equal(hash(data),expected)
  const src=fs.readFileSync('original/'+file,'utf8')
  if(!file.startsWith('First-')){assert.equal(src,data.toString());continue}
  const out=data.toString('utf8')
  const clips=h=>JSON.parse(h.match(/const clips=(\[null,.*\])/)[1])
  const voices=clips(src)
  assert.deepEqual(clips(out),voices)
  assert.equal(voices.length-1,58)
  const practice=h=>h.match(/const practice='([A-Za-z0-9+\/=]+)'/)[1]
  assert.equal(practice(src),practice(out))
  assert.equal(out.includes('__THREE__="180"'),true)
  console.log(dir,file,expected,'58 voice entries + embedded practice unchanged')
 }
}
const faces=require('./model/canopy.json')
let triangles=0
for(const [color,n,pts] of faces){
 assert([0,1].includes(color))
 assert(Math.abs(Math.hypot(...n)-1)<1e-4)
 for(let i=2;i<pts.length;i++){
  const [a,b]=[pts[i-1],pts[i]].map(p=>p.map((x,j)=>x-pts[0][j]))
  const cross=a.slice(0,3).map((_,k)=>a[(k+1)%3]*b[(k+2)%3]-a[(k+2)%3]*b[(k+1)%3])
  const area=Math.hypot(...cross)
  assert(area>1e-7&&cross.reduce((s,x,j)=>s+x*n[j],0)>0)
  assert(Math.abs(Math.abs(a[3]*b[4]-a[4]*b[3])/area-9)<.02)
  triangles++
 }
}
console.log('Canopy triangles, consistent UV scale and winding',triangles)
