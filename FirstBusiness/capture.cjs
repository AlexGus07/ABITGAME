const {open}=require('./browser.cjs'),{start}=require('./bench.cjs'),fs=require('fs')
;(async()=>{
 const {browser,page}=await open()
 try{
  await start(page)
  const data=await page.evaluate(async()=>{
   street.me.z=9.36
   const scene=await new Promise(resolve=>{
    let fn=rr.render
    rr.render=function(o,c){fn.call(this,o,c);rr.render=fn;resolve(o)}
    city3D.redraw()
   })
   const parts=[],geos={}
   for(let mesh of scene.children.filter(m=>m.userData.whole)){
    for(let i=0;i<mesh.count;i++){
     let mat=mesh.matrix.clone();mesh.getMatrixAt(i,mat)
     const [x,y,z]=mat.elements.slice(12)
     if(Math.abs(x-.1)>1.86||y>1.3||z<6.88||z>8.12)continue
     const color=mesh.material.color.clone();mesh.getColorAt(i,color)
     const name=mesh.name
     if(!geos[name]){
      const g=mesh.geometry
      geos[name]={p:[...g.attributes.position.array],normals:[...g.attributes.normal.array],uv:[...g.attributes.uv.array],f:g.index?[...g.index.array]:Array.from({length:g.attributes.position.count},(_,i)=>i)}
     }
     parts.push({name,color:color.getHexString(),matrix:mat.elements.map(v=>+v.toFixed(5))})
    }
   }
   return {geos,parts,doors:[...paths.coords].map(([id,k])=>[id,...paths.pos(k),paths.path(paths.nearest(.1,8.65),k).length])}
  })
  fs.writeFileSync('work/cafe.json',JSON.stringify(data))
  console.log(data.doors,data.parts.map(({name,matrix:m,color})=>[name,color,m[12],m[13],m[14],m[0],m[5],m[10]].join(' ')))
 }finally{await browser.close()}
})()
