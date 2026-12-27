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
// Coordinates are relative to the lease frontage. Retain the two outer wings.
const palette={shade:0x857867,canvas:0x09636a,linen:0xffe6ba,trim:0xefad50,shadow:0x10363d,glass:0x21505a,light:0xffd186,ivory:0xfff3cf,tile:0x176060,edge:0x93603c}
const panel=(k,x,y,z,w,h)=>face(k,[[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]])
function top(k,x,y,z,w,d){
 face(k,[[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]])
}
for(let i=0;i<15;i++){
 if(i>=5&&i<=9)continue
 const a=(i-7.5)*.216,b=a+.216,k=i%2?'linen':'canvas'
 face(k,[[a,.925,.772],[b,.925,.772],[b,1.04,-.05],[a,1.04,-.05]])
 face(k,[[a,.863,.772],[a+.044,.834,.772],[b-.044,.834,.772],[b,.863,.772],[b,.925,.772],[a,.925,.772]])
}
for(const side of [-1,1]){
 const x=side*1.62
 const pts=[[x,.925,.772],[x,1.04,-.05],[x,.868,-.05],[x,.868,.772]]
 face('canvas',side>0?pts.reverse():pts)
}

// Recessed entrance, brass edge and a cup silhouette in the fascia.
function slope(k,x,z,w,d,lift=0){
 const pts=[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]]
 face(k,pts.map(([a,b])=>[a,1.31-.47*b+lift,b]))
}
slope('canvas',0,.255,1.1,.61)
slope('ivory',-.035,.232,.336,.202,.024)
slope('ivory',.176,.218,.116,.135,.026)
slope('canvas',.171,.218,.065,.061,.048)
slope('ivory',0,.403,.48,.054,.024)
panel('shadow',0,.951,.56,1.1,.141)
panel('trim',0,1.033,.56,1.1,.026)
panel('trim',0,.86,.56,1.1,.041)
for(const side of [-1,1]){
 const x=side*.55
 const pts=[[x,.85,.56],[x,.85,-.05],[x,1.333,-.05],[x,1.047,.56]]
 face('canvas',side>0?pts.reverse():pts)
 slope('trim',side*.505,.255,.035,.61,.019)
 panel('shadow',side*.49,.48,.28,.10,.76)
 panel('trim',side*.48,.48,.292,.034,.76)
 panel('glass',side*.228,.485,.19,.425,.65)
 panel('light',side*.225,.69,.198,.39,.17)
 panel('trim',side*.071,.46,.234,.033,.23)
 panel('shadow',side*.523,.65,.31,.14,.29)
 panel('ivory',side*.523,.653,.318,.099,.193)
 // Local amber window light and a band of occlusion beneath the fabric.
 for(let i=0;i<3;i++){
  const u=side*(.67+i*.26)
  panel('edge',u,.44,.177,.235,.63)
  panel('light',u,.46,.18,.23,.47)
  panel('shadow',u,.746,.182,.23,.1)
 }
 face('shade',Array.from({length:10},(_,i)=>[side*1.05+.28*Math.sin(i*Math.PI/5),.041,.83+.21*Math.cos(i*Math.PI/5)]))
}
// Runner fitted to the three existing risers, inset brass nosings.
for(let i=0;i<3;i++){
 const y=.093+.049*i,z=.68-.13*i
 top('tile',0,y,z-.087,.82,.133)
 panel('shadow',0,y-.024,z+.013,.82,.049)
 top('trim',0,y,z-.004,.82,.034)
}

top('tile',0,.052,.88,.9,.39)
for(const side of [-1,1])top('trim',side*.475,.052,.88,.033,.39)
D.objects.get("Canopy").hide_render=true
D.objects.get("Canopy").hide_set(true)
const m=D.meshes.new("Terrace cloth")
m.from_pydata(verts,[],faces);m.update()
const uv=m.uv_layers.new({name:'Woven UV'})
for(let i=0;i<verts.length;i++)uv.data[i].uv=uvs[i]
const ob=D.objects.new("Cafe entrance",m);C.scene.collection.objects.link(ob)
const names=Object.keys(palette)
for(const name of names){
 const mat=D.materials.new('Cafe '+name)
 const v=palette[name]
 mat.diffuse_color=[...([16,8,0].map(n=>Math.pow(((v>>n)&255)/255,2.2))),1]
 mat.roughness=name==='trim'?.4:.8
 m.materials.append(mat)
}
for(let i=0;i<faces.length;i++)m.polygons[i].material_index=names.indexOf(keys[i])
C.view_layer.update()
const clean=v=>+v.toFixed(5)
const result=[]
for(let i=0;i<m.polygons.length;i++){
 const p=m.polygons[i],N=p.normal,pts=[]
 for(let k=0;k<p.loop_total;k++){
  const j=p.loop_start+k,v=m.vertices[m.loops[j].vertex_index].co
  pts.push([v[0],v[2],-v[1],...Array.from(uv.data[j].uv)].map(clean))
 }
 result.push([palette[names[p.material_index]],[N[0],N[2],-N[1]].map(clean),pts])
}
return result
