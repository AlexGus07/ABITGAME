import * as T from '../preview/vendor/build/three.module.min.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const path=JSON.parse(fs.readFileSync('preview/camera.json'))
const audit=JSON.parse(fs.readFileSync('checks/flight.json'))
const v=a=>new T.Vector3(...a)
const curve=new T.CatmullRomCurve3(path.camera.map(v),false,'catmullrom',.42)
const names=Object.keys(path.models)
for(const name of names){
 const distances=Array.from({length:4001},(_,i)=>curve.getPoint(i/4000).distanceTo(v(path.models[name])))
 console.log(name,'minimum distance to pivot',Math.min(...distances).toFixed(3))
}
for(let i=1;i<=3;i++){
 const a=audit[4*i],b=audit[4*i+1]
 const dx=names.slice(i-1,i+1).map(k=>Math.abs(a.models[k].x-b.models[k].x))
 assert(dx[0]>dx[1])
 console.log(a.progress,b.progress,'near/far horizontal shift (px)',dx.map(n=>n.toFixed(2)))
}

