const verts=[],faces=[],keys=[],uvs=[]
function face(key,pts){
 const start=verts.length
 for(const [x,y,z] of pts)verts.push([x,-z,y])
 faces.push(pts.map((_,i)=>start+i));keys.push(key)
 const [x0,y0,z0]=pts[0]
 const [x1,y1,z1]=pts[1]
 const len=Math.hypot(x1-x0,y1-y0,z1-z0)
 for(const [x,y,z] of pts){
  const u=((x-x0)*(x1-x0)+(y-y0)*(y1-y0)+(z-z0)*(z1-z0))/len
  const v=Math.sqrt(Math.max(0,(x-x0)**2+(y-y0)**2+(z-z0)**2-u*u))
  uvs.push([u*3,v*3])
 }
}
// Sloped canvas with a three-segment scallop at each seam.
for(let i=0;i<15;i++){
 const a=(i-7.5)*.216,b=a+.216,k=i%2?'linen':'canvas'
 face(k,[[a,.925,.772],[b,.925,.772],[b,1.04,-.05],[a,1.04,-.05]])
 face(k,[[a,.863,.772],[a+.044,.834,.772],[b-.044,.834,.772],[b,.863,.772],[b,.925,.772],[a,.925,.772]])
}
for(const side of [-1,1]){
 const x=side*1.62
 const pts=[[x,.925,.772],[x,1.04,-.05],[x,.868,-.05],[x,.868,.772]]
 face('canvas',side>0?pts.reverse():pts)
}
const m=D.meshes.new("Terrace cloth")
m.from_pydata(verts,[],faces);m.update()
const uv=m.uv_layers.new({name:'Woven UV'})
for(let i=0;i<verts.length;i++)uv.data[i].uv=uvs[i]
const ob=D.objects.new("Canopy",m);C.scene.collection.objects.link(ob)
for(const name of ['canvas','linen']){
 const mat=D.materials.new(name)
 mat.diffuse_color=name==='linen'?[.97,.81,.56,1]:[.017,.19,.205,1]
 mat.roughness=.78
 m.materials.append(mat)
}
for(let i=0;i<faces.length;i++)m.polygons[i].material_index=keys[i]==='linen'?1:0
for(const obj of Array.from(D.objects)){
 if(['567b93','f1dfc2'].includes(obj.active_material.name)&&obj.location[2]>.85){obj.hide_render=true;obj.hide_set(true)}
}
C.view_layer.update()
const clean=v=>+v.toFixed(5)
const result=[]
for(let i=0;i<m.polygons.length;i++){
 const p=m.polygons[i],N=p.normal,pts=[]
 for(let k=0;k<p.loop_total;k++){
  const j=p.loop_start+k,v=m.vertices[m.loops[j].vertex_index].co
  pts.push([v[0],v[2],-v[1],...Array.from(uv.data[j].uv)].map(clean))
 }
 result.push([p.material_index,[N[0],N[2],-N[1]].map(clean),pts])
}
return result
