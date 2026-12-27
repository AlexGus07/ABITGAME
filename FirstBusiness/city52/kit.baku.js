// Local metres. +Z points toward street. Split faces keep hard edges.
const make=(name,faces)=>{
 const m=D.meshes.new(name),v=[],indices=[],uv=[]
 for(const f of faces){
  indices.push(f.map(([x,y,z])=>v.push([x,-z,y])-1))
  const [a,b]=f,dir=b.map((x,i)=>x-a[i]),len=Math.hypot(...dir)
  for(const p of f){
   const d=p.map((x,i)=>x-a[i]),u=d.reduce((s,x,i)=>s+x*dir[i],0)/len
   uv.push([u,Math.sqrt(Math.max(0,Math.hypot(...d)**2-u*u))])
  }
 }
 m.from_pydata(v,[],indices);m.update()
 const ob=D.objects.new(name,m);C.scene.collection.objects.link(ob)
 const tex=m.uv_layers.new({name:'Meter'})
 for(let i=0;i<uv.length;i++)tex.data[i].uv=uv[i]
 const result=[]
 for(let i=0;i<faces.length;i++){
 const n=m.polygons[i].normal
 for(let j=2;j<faces[i].length;j++)for(const k of [0,j-1,j]){
 const p=m.vertices[indices[i][k]].co
 result.push([p[0],p[2],-p[1],n[0],n[2],-n[1]].map(x=>+x.toFixed(5)))
 }}
 return result
}
function rail(r){
 const q=.5-r,a=[[-q,.5],[q,.5],[.5,q],[.5,-q],[q,-.5],[-q,-.5],[-.5,-q],[-.5,q]]
 const top=a.map(([x,z])=>[x,.5,z]),bot=a.map(([x,z])=>[x,-.5,z])
 return [top,bot.slice().reverse(),...top.map((p,i)=>[p,bot[i],bot[(i+1)%8],top[(i+1)%8]])]
}
const out={rail:make('Chamfered coping',rail(.085)),case:make('Kiosk and planter',rail(.16)),coat:make('Tailored silhouette',rail(.195))}
let i=0;for(const o of Array.from(D.objects))o.location[0]=1.5*i++
return out
