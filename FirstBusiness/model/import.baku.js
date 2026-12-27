const {geos,parts}=params
const data={},report=[]
for(const [name,g] of Object.entries(geos)){
 const m=D.meshes.new("source_"+name),verts=[],faces=[]
 for(let i=0;i<g.p.length;i+=3)verts.push([g.p[i],-g.p[i+2],g.p[i+1]])
 for(let i=0;i<g.f.length;i+=3)faces.push(g.f.slice(i,i+3))
 m.from_pydata(verts,[],faces);m.update()
 let uv=m.uv_layers.new({name:'Game UV'})
 let over=0,under=0,bad=0,ratio=0
 for(let i=0;i<g.f.length;i++){
  const k=g.f[i]
  uv.data[i].uv=g.uv.slice(k*2,k*2+2)
  if(i%3===0){
   const f=m.polygons[Math.floor(i/3)],N=f.normal
   if(N[0]*g.normals[k*3]-N[1]*g.normals[k*3+2]+N[2]*g.normals[k*3+1]<.5)bad++
   const [a,b,c]=g.f.slice(i,i+3).map(v=>g.uv.slice(v*2,v*2+2))
   let d=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2
   if(d<1e-8)under++
   if(a.some(t=>t<0||t>1))over++
   ratio=Math.max(ratio, f.area/Math.max(1e-8,d))
  }
 }
 report.push({name,faces:faces.length,flipped:bad,degenerateUV:under,outside:over,maxAreaRatio:ratio})
 data[name]=m
}
for(const {name,color,matrix:a} of parts){
 const mat=D.materials.get(color)||D.materials.new(color)
 mat.diffuse_color=[...color.match(/../g).map(v=>Math.pow(parseInt(v,16)/255,2.2)),1]
 const ob=D.objects.new(name,data[name]);C.scene.collection.objects.link(ob)
 if(ob.data.materials.length===0)ob.data.materials.append(mat)
 ob.material_slots[0].link='OBJECT';ob.material_slots[0].material=mat
 ob.location=[a[12]-.1,6.98-a[14],a[13]];ob.scale=[a[0],a[10],a[5]]
}
C.view_layer.update()
return {report,count:D.objects.length}
