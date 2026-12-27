// Run via Baku on a fresh copy of the original Studio.blend.
const scene=C.scene,dir=params.dir
for(const name of ['logoMilk.001','logo','Display logo'])D.objects.remove(D.objects.get(name),{do_unlink:true})
const specs=[
 ['heart','HeartPulse',[0,0,-.16],0,.255,1.016,0],
 ['scope','Membrane',[.82,-.24,-.33],-.52,.03,1.135,0],
 ['pressure','Dial',[.27,-.37,.44],.49,0,1.14,0],
 ['bottle','Label',[0,0,-.1],-.77,0,1.04,.23]
]
function edge(parent,material,[x,y,z],r,w,vertical=false){
 let v=[],f=[],n=64,m=8
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=i*2*Math.PI/n,b=j*2*Math.PI/m,rho=r+w*Math.cos(b)
  const X=rho*Math.cos(a),Y=rho*Math.sin(a),Z=w*Math.sin(b)
  v.push(vertical?[x+X,y+Y,z+Z]:[x+X,y-Z,z+Y])
  let k=(i+1)%n,l=(j+1)%m
  f.push([i*m+j,k*m+j,k*m+l,i*m+l])
 }
 const mesh=D.meshes.new(parent.name+' rim');mesh.from_pydata(v,[],f);mesh.update()
 const o=D.objects.new(mesh.name,mesh);scene.collection.objects.link(o);o.parent=parent
 mesh.materials.append(D.materials.get(material))
 mesh.polygons.foreach_set('use_smooth',new Uint8Array(f.length).fill(1))
}
scene.frame_set(1)
for(let [i,[name,clip,pivot,start,end,size,lift]] of specs.entries()){
 const root=D.objects.get(name),holder=root.parent
 holder.location=[0,0,0]
 if(name==='heart'){
   const o=D.objects.get('heartVein.001')
   o.location=[0,.006,0]
   // Seat the coronary branches just inside the surface. Smooth the lip highlights.
   for(const v of D.objects.get('heartGlass.001').data.vertices){
     if(v.co.z>1.77)v.co.y-=.014*(v.co.z-1.77)/.3
   }
 }
 if(name==='scope'){
   edge(root,'Milk',[1.11,-.232,-.33],.424,.023)
   edge(root,'Glass',[1.11,-.455,-.33],.287,.016)
   // Give overlapping lengths of the hose clearance.
   const hose=D.objects.get('scopeGlass.001').data
   for(let j=728;j<2268;j++){
    const v=hose.vertices[j]
    v.co.y-=.21*Math.exp(-Math.pow((j-1570)/188,2))
   }
 }
 if(name==='pressure'){
   edge(root,'Milk',[.27,-.408,.44],.814,.022)
   edge(root,'Glass',[.27,-.536,.44],.699,.018)
 }
 if(name==='bottle'){
   edge(root,'Glass',[0,0,1.044],.663,.033,true)
   edge(root,'Glass',[0,0,-1.508],.98,.024,true)
 }
 const meshes=Array.from(root.children)
 const focus=D.objects.new(clip+'Pivot',null)
 scene.collection.objects.link(focus);focus.parent=root
 for(let o of meshes){
  o.parent=focus;o.location=Array.from(o.location,(x,k)=>x-pivot[k])
 }
 for(let frame of [1,10,20,28]){
   const t=(frame-1)/27,s=name==='heart'?[1,1.072,.99,size][[1,10,20,28].indexOf(frame)]:1+(size-1)*t
   focus.location=[pivot[0],pivot[1],pivot[2]+lift*t]
   focus.scale=[s,s,s]
   focus.rotation_euler=[0,0,start+(end-start)*t*(2-t)]
   for(let key of ['location','scale','rotation_euler'])focus.keyframe_insert(key,{frame})
 }
 focus.animation_data.action.name=clip
 scene.frame_set(1);C.view_layer.update()
 bpy.ops.object.select_all({action:'DESELECT'})
 for(let o of [root,focus,...meshes])o.select_set(true)
 C.view_layer.objects.active=root
 bpy.ops.export_scene.gltf({filepath:dir+'preview/models/'+name+'.glb',use_selection:true,export_animation_mode:'ACTIONS',export_force_sampling:false})
 holder.location=[(i-1.5)*4,0,0]
}
scene.frame_set(1)
return await ba.session.save({path:dir+'source/MedicalMotion.blend'})
